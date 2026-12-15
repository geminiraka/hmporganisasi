<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Member extends Model
{
    protected $fillable = [
        'period_id', 'division_id', 'user_id', 'name', 'slug', 'code', 'nis',
        'class_name', 'position', 'tier', 'bio', 'instagram', 'email',
        'photo_path', 'photo_bg', 'sort_order', 'is_active',
    ];

    protected $casts = ['is_active' => 'boolean'];

    public function period(): BelongsTo
    {
        return $this->belongsTo(Period::class);
    }

    public function division(): BelongsTo
    {
        return $this->belongsTo(Division::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function attendances(): HasMany
    {
        return $this->hasMany(Attendance::class);
    }
}
