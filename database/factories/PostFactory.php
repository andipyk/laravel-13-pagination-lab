<?php

namespace Database\Factories;

use App\Enums\PostCategory;
use App\Models\Post;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Post>
 */
class PostFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'title' => rtrim(fake()->sentence(6), '.'),
            'category' => fake()->randomElement(PostCategory::cases()),
            'reading_minutes' => fake()->numberBetween(2, 15),
            'published_at' => fake()->dateTimeBetween('-3 years'),
        ];
    }
}
