<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Division extends Model
{
    protected $fillable = ['name', 'short_name', 'slug', 'description', 'focus', 'sort_order'];

    public function members(): HasMany
    {
        return $this->hasMany(Member::class);
    }

    public function programs(): HasMany
    {
        return $this->hasMany(Program::class);
    }
}
