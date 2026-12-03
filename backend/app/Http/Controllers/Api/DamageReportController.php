<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\DamageReport;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class DamageReportController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $reports = $request->user()
            ->damageReports()
            ->latest('reported_at')
            ->paginate(15);

        $reports->through(fn (DamageReport $report) => $this->present($report));

        return response()->json($reports);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'type' => ['required', 'string', 'in:housing,road,school,infrastructure'],
            'description' => ['required', 'string', 'max:2000'],
            'approximate_location' => ['required', 'string', 'max:255'],
            'reported_at' => ['nullable', 'date', 'before_or_equal:now'],
            'photo' => ['nullable', 'image', 'mimes:jpeg,png,webp', 'max:5120'],
        ]);

        $photoPath = $request->file('photo')?->store('damage-reports');

        $report = $request->user()->damageReports()->create([
            'type' => $validated['type'],
            'description' => $validated['description'],
            'approximate_location' => $validated['approximate_location'],
            'photo_path' => $photoPath,
            'reported_at' => $validated['reported_at'] ?? now(),
            'status' => 'received',
        ]);

        return response()->json([
            'data' => $this->present($report),
        ], 201);
    }

    public function adminDashboard(): JsonResponse
    {
        $statusCounts = DamageReport::query()
            ->selectRaw('status, COUNT(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        return response()->json([
            'total' => (int) $statusCounts->sum(),
            'received' => (int) $statusCounts->get('received', 0),
            'in_verification' => (int) $statusCounts->get('in_verification', 0),
            'treated' => (int) $statusCounts->get('treated', 0),
        ]);
    }

    public function adminIndex(): JsonResponse
    {
        $reports = DamageReport::query()
            ->latest('reported_at')
            ->paginate(20);

        $reports->through(fn (DamageReport $report) => $this->present($report));

        return response()->json($reports);
    }

    public function adminShow(DamageReport $damageReport): JsonResponse
    {
        return response()->json([
            'data' => $this->present($damageReport),
        ]);
    }

    public function adminPhoto(DamageReport $damageReport): StreamedResponse
    {
        abort_unless($damageReport->photo_path, 404);

        return Storage::disk('local')->response($damageReport->photo_path);
    }

    public function updateStatus(Request $request, DamageReport $damageReport): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'string', 'in:received,in_verification,treated'],
        ]);

        $damageReport->update(['status' => $validated['status']]);

        return response()->json([
            'data' => $this->present($damageReport->refresh()),
        ]);
    }

    private function present(DamageReport $report): array
    {
        return [
            'id' => $report->id,
            'type' => $report->type,
            'description' => $report->description,
            'approximate_location' => $report->approximate_location,
            'reported_at' => $report->reported_at,
            'status' => $report->status,
            'photo_attached' => $report->photo_path !== null,
        ];
    }
}
