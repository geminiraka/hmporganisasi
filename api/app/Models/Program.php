<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Program extends Model
{
    protected $fillable = [
        'division_id', 'title', 'slug', 'summary', 'description', 'status',
        'starts_on', 'ends_on', 'budget', 'progress', 'is_featured',
    ];

    protected $casts = [
        'starts_on' => 'date',
        'ends_on' => 'date',
        'budget' => 'integer',
        'progress' => 'integer',
        'is_featured' => 'boolean',
    ];

    public function division(): BelongsTo
    {
        return $this->belongsTo(Division::class);
    }
}
