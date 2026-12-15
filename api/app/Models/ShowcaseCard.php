<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ShowcaseCard extends Model
{
    protected $fillable = [
        'title',
        'subtitle',
        'description',
        'image_path',
        'link_url',
        'sort_order',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'sort_order' => 'integer',
    ];
}
