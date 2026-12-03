<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FamilyProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $profile = $request->user()->familyProfile()->first();

        if (! $profile) {
            return response()->json([
                'message' => 'Family profile not found.',
            ], 404);
        }

        return response()->json([
            'data' => $profile,
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'family_name' => ['required', 'string', 'max:120'],
            'member_count' => ['required', 'integer', 'min:1', 'max:50'],
            'special_needs' => ['nullable', 'string', 'max:2000'],
            'gathering_place' => ['nullable', 'string', 'max:255'],
            'trusted_contact_name' => ['nullable', 'string', 'max:120'],
            'trusted_contact_phone' => ['nullable', 'string', 'max:30'],
            'checklist' => ['sometimes', 'array', 'max:30'],
            'checklist.*' => ['boolean'],
        ]);

        $profile = $request->user()->familyProfile()->updateOrCreate([], $validated);

        return response()->json([
            'data' => $profile,
        ]);
    }
}
