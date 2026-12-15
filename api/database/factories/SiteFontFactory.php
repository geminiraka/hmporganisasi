<?php

namespace Database\Factories;

use App\Models\SiteFont;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<SiteFont>
 */
class SiteFontFactory extends Factory
{
    protected $model = SiteFont::class;

    public function definition(): array
    {
        $name = fake()->unique()->words(2, true);

        return [
            'name' => Str::title($name),
            'family' => 'AksaraFont'.fake()->unique()->numberBetween(1, 9999),
            'file_path' => 'fonts/'.Str::slug($name).'.woff2',
            'kind' => fake()->randomElement(['display', 'body', 'both']),
            'weight' => '400',
            'sort_order' => 0,
        ];
    }
}
