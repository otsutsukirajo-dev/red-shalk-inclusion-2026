<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\SafetyLink;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class SafetyLinkController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $links = $request->user()
            ->safetyLinks()
            ->with('confirmations:id,safety_link_id,member_name,message,confirmed_at')
            ->latest()
            ->paginate(20);

        return response()->json($links);
    }

    public function store(Request $request): JsonResponse
    {
        $token = Str::random(64);
        $expiresAt = now()->addHours(24);

        $link = $request->user()->safetyLinks()->create([
            'token_hash' => hash('sha256', $token),
            'expires_at' => $expiresAt,
        ]);

        return response()->json([
            'id' => $link->id,
            'confirmation_token' => $token,
            'expires_at' => $link->expires_at,
        ], 201);
    }

    public function confirm(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'token' => ['required', 'string', 'min:32', 'max:128'],
            'member_name' => ['required', 'string', 'max:120'],
            'message' => ['nullable', 'string', 'max:500'],
        ]);

        $link = SafetyLink::query()
            ->where('token_hash', hash('sha256', $validated['token']))
            ->where('expires_at', '>', now())
            ->first();

        if (! $link) {
            return response()->json([
                'message' => 'This confirmation link is invalid or expired.',
            ], 404);
        }

        $memberName = trim($validated['member_name']);
        $alreadyConfirmed = $link->confirmations()
            ->whereRaw('LOWER(member_name) = ?', [mb_strtolower($memberName)])
            ->exists();

        if ($alreadyConfirmed) {
            return response()->json([
                'message' => 'This family member has already confirmed their safety.',
            ], 409);
        }

        $confirmation = $link->confirmations()->create([
            'member_name' => $memberName,
            'message' => $validated['message'] ?? null,
            'confirmed_at' => now(),
        ]);

        return response()->json([
            'message' => 'Safety confirmation received.',
            'confirmed_at' => $confirmation->confirmed_at,
        ], 201);
    }
}
