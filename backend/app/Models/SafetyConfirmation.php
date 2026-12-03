<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class SafetyConfirmation extends Model
{
    protected $fillable = [
        'member_name',
        'message',
        'confirmed_at',
    ];

    protected function casts(): array
    {
        return [
            'confirmed_at' => 'datetime',
        ];
    }

    public function safetyLink(): BelongsTo
    {
        return $this->belongsTo(SafetyLink::class);
    }
}
