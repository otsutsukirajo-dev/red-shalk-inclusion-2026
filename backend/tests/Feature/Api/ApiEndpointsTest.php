<?php

namespace Tests\Feature\Api;

use App\Models\DamageReport;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ApiEndpointsTest extends TestCase
{
    use RefreshDatabase;

    public function test_private_endpoints_require_a_sanctum_token(): void
    {
        $this->getJson('/api/v1/family-profile')->assertUnauthorized();
        $this->getJson('/api/v1/safety-links')->assertUnauthorized();
        $this->getJson('/api/v1/damage-reports')->assertUnauthorized();
    }

    public function test_administration_routes_require_admin_and_allow_status_updates(): void
    {
        $memberToken = $this->registerUser('member@example.test');
        $this->getAsToken('/api/v1/admin/dashboard', $memberToken)->assertForbidden();

        $admin = User::factory()->create(['email' => 'admin@example.test']);
        $admin->forceFill(['is_admin' => true])->save();
        $adminToken = $admin->createToken('admin-test')->plainTextToken;
        $reporter = User::factory()->create(['email' => 'reporter@example.test']);
        Storage::fake('local');
        Storage::disk('local')->put('damage-reports/admin-demo.png', 'private demo image');
        $report = $reporter->damageReports()->create([
            'type' => 'housing',
            'description' => 'Fictional administration test report.',
            'approximate_location' => 'Demo location',
            'photo_path' => 'damage-reports/admin-demo.png',
            'reported_at' => now()->subMinute(),
            'status' => 'received',
        ]);

        $this->getAsToken('/api/v1/admin/dashboard', $adminToken)
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('received', 1);
        $this->getAsToken('/api/v1/admin/damage-reports', $adminToken)
            ->assertOk()
            ->assertJsonPath('data.0.id', $report->id);
        $this->getAsToken("/api/v1/admin/damage-reports/{$report->id}", $adminToken)
            ->assertOk()
            ->assertJsonPath('data.status', 'received');
        $this->app['auth']->forgetGuards();
        $this->withToken($adminToken)->get("/api/v1/admin/damage-reports/{$report->id}/photo")->assertOk();
        $this->app['auth']->forgetGuards();
        $this->withToken($memberToken)->get("/api/v1/admin/damage-reports/{$report->id}/photo")->assertForbidden();
        $this->app['auth']->forgetGuards();
        $this->withToken($adminToken)->patchJson(
            "/api/v1/admin/damage-reports/{$report->id}/status",
            ['status' => 'in_verification'],
        )->assertOk()->assertJsonPath('data.status', 'in_verification');
        $this->app['auth']->forgetGuards();
        $this->withToken($adminToken)->patchJson(
            "/api/v1/admin/damage-reports/{$report->id}/status",
            ['status' => 'unauthorized'],
        )->assertUnprocessable();

        $this->getAsToken('/api/v1/admin/dashboard', $memberToken)->assertForbidden();
    }

    public function test_register_login_and_logout_issue_and_revoke_a_limited_token(): void
    {
        $response = $this->postJson('/api/v1/register', [
            'name' => 'Demo Family',
            'email' => 'demo@example.test',
            'password' => 'safe-password',
            'password_confirmation' => 'safe-password',
            'is_admin' => true,
        ])->assertCreated()
            ->assertJsonMissingPath('user.password');
        $response->assertJsonPath('user.is_admin', false);

        $token = $response->json('token');
        $this->getAsToken('/api/v1/user', $token)->assertOk();

        $this->postJson('/api/v1/login', [
            'email' => 'demo@example.test',
            'password' => 'safe-password',
        ])->assertOk()->assertJsonMissingPath('user.password');

        $tokenId = explode('|', $token, 2)[0];
        $this->postAsToken('/api/v1/logout', $token)->assertOk();
        $this->assertDatabaseMissing('personal_access_tokens', ['id' => $tokenId]);
        $this->getAsToken('/api/v1/user', $token)->assertUnauthorized();
    }

    public function test_family_profile_is_validated_and_scoped_to_its_owner(): void
    {
        $token = $this->registerUser('family@example.test');

        $this->putAsToken('/api/v1/family-profile', $token, [
            'family_name' => 'Demo household',
            'member_count' => 4,
            'special_needs' => 'Fictional example only',
            'gathering_place' => 'Demo community hall',
            'trusted_contact_name' => 'Demo contact',
            'trusted_contact_phone' => '+261000000000',
            'checklist' => ['water' => true, 'documents' => false],
        ])->assertOk()
            ->assertJsonPath('data.member_count', 4)
            ->assertJsonPath('data.checklist.water', true);

        $this->getAsToken('/api/v1/family-profile', $token)
            ->assertOk()
            ->assertJsonPath('data.family_name', 'Demo household');

        $otherToken = $this->registerUser('other@example.test');
        $this->getAsToken('/api/v1/user', $otherToken)
            ->assertJsonPath('user.email', 'other@example.test');
        $this->getAsToken('/api/v1/family-profile', $otherToken)->assertNotFound();

        $this->putAsToken('/api/v1/family-profile', $token, [
            'family_name' => 'Invalid household',
            'member_count' => 0,
        ])->assertUnprocessable();
    }

    public function test_safety_link_stores_only_a_hash_and_supports_multiple_confirmations(): void
    {
        $token = $this->registerUser('safety@example.test');
        $response = $this->postAsToken('/api/v1/safety-links', $token)->assertCreated();
        $plainToken = $response->json('confirmation_token');
        $tokenHash = hash('sha256', $plainToken);

        $this->assertDatabaseHas('safety_links', ['token_hash' => $tokenHash]);
        $this->assertDatabaseMissing('safety_links', ['token_hash' => $plainToken]);

        $this->postJson('/api/v1/safety-confirmations', [
            'token' => $plainToken,
            'member_name' => 'Demo Member One',
        ])->assertCreated();

        $this->postJson('/api/v1/safety-confirmations', [
            'token' => $plainToken,
            'member_name' => 'Demo Member Two',
            'message' => 'Fictional confirmation',
        ])->assertCreated();

        $this->postJson('/api/v1/safety-confirmations', [
            'token' => $plainToken,
            'member_name' => 'demo member one',
        ])->assertStatus(409);

        $this->getAsToken('/api/v1/safety-links', $token)
            ->assertOk()
            ->assertJsonPath('data.0.confirmations.0.member_name', 'Demo Member One')
            ->assertJsonMissingPath('data.0.token_hash');

        $expiredToken = 'expired-demo-token-'.str_repeat('x', 40);
        $user = User::where('email', 'safety@example.test')->firstOrFail();
        $user->safetyLinks()->create([
            'token_hash' => hash('sha256', $expiredToken),
            'expires_at' => now()->subMinute(),
        ]);

        $this->postJson('/api/v1/safety-confirmations', [
            'token' => $expiredToken,
            'member_name' => 'Another Demo Member',
        ])->assertNotFound();
    }

    public function test_damage_report_upload_is_private_and_user_status_cannot_be_forged(): void
    {
        Storage::fake('local');
        $token = $this->registerUser('reporter@example.test');

        $response = $this->withToken($token)->post('/api/v1/damage-reports', [
            'type' => 'housing',
            'description' => 'Fictional demo damage report.',
            'approximate_location' => 'Demo neighborhood',
            'reported_at' => now()->subMinute()->toDateTimeString(),
            'status' => 'treated',
            'photo' => UploadedFile::fake()->createWithContent(
                'demo-damage.png',
                base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/r9sAAAAASUVORK5CYII=', true),
            ),
        ], ['Accept' => 'application/json'])
            ->assertCreated()
            ->assertJsonPath('data.status', 'received')
            ->assertJsonPath('data.photo_attached', true)
            ->assertJsonMissingPath('data.photo_path')
            ->assertJsonMissingPath('data.user_id');

        $report = DamageReport::findOrFail($response->json('data.id'));
        Storage::disk('local')->assertExists($report->photo_path);

        $this->getAsToken('/api/v1/damage-reports', $token)
            ->assertOk()
            ->assertJsonPath('data.0.status', 'received');
    }

    private function registerUser(string $email): string
    {
        return $this->postJson('/api/v1/register', [
            'name' => 'Fictional Demo User',
            'email' => $email,
            'password' => 'safe-password',
            'password_confirmation' => 'safe-password',
        ])->assertCreated()->json('token');
    }

    private function getAsToken(string $uri, string $token)
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($token)->getJson($uri);
    }

    private function postAsToken(string $uri, string $token)
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($token)->postJson($uri);
    }

    private function putAsToken(string $uri, string $token, array $data)
    {
        $this->app['auth']->forgetGuards();

        return $this->withToken($token)->putJson($uri, $data);
    }
}
