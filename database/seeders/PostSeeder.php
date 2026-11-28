<?php

namespace Database\Seeders;

use App\Enums\PostCategory;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class PostSeeder extends Seeder
{
    /**
     * Seed a large posts table so pagination differences are measurable.
     */
    public function run(int $total = 100_000): void
    {
        $authorIds = User::factory(40)->create()->modelKeys();
        $categories = array_column(PostCategory::cases(), 'value');
        $now = now();

        // Raw chunked inserts: model events and factories would make 100k rows take minutes.
        foreach (array_chunk(range(1, $total), 1_000) as $chunk) {
            DB::table('posts')->insert(array_map(fn (): array => [
                'user_id' => fake()->randomElement($authorIds),
                'title' => rtrim(fake()->sentence(6), '.'),
                'category' => fake()->randomElement($categories),
                'reading_minutes' => fake()->numberBetween(2, 15),
                'published_at' => fake()->dateTimeBetween('-3 years'),
                'created_at' => $now,
                'updated_at' => $now,
            ], $chunk));
        }
    }
}
