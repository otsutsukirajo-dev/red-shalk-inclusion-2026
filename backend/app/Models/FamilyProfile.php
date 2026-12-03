<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FamilyProfile extends Model
{
    protected $fillable = [
        'family_name',
        'member_count',
        'special_needs',
        'gathering_place',
        'trusted_contact_name',
        'trusted_contact_phone',
        'checklist',
    ];

    protected function casts(): array
    {
        return [
            'checklist' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
