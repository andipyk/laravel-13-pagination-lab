<?php

use App\Enums\PostCategory;
use App\Models\Post;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->actingAs($author = User::factory()->create());
    Post::factory(30)->for($author, 'author')->create();
});

it('redirects guests to the login page', function () {
    auth()->logout();

    $this->get(route('posts.offset'))->assertRedirect(route('login'));
});

it('paginates with page numbers and a total', function () {
    $this->get(route('posts.offset', ['per_page' => 10, 'page' => 2]))
        ->assertInertia(fn (Assert $page) => $page
            ->component('posts/offset')
            ->has('posts.data', 10)
            ->where('posts.meta.total', 30)
            ->where('posts.meta.current_page', 2)
            ->where('defaultPerPage', 25)
            ->where('queries.0.sql', fn (string $sql) => str_contains($sql, 'count(*)')));
});

it('skips the count query for simple pagination', function () {
    $this->get(route('posts.simple', ['per_page' => 10]))
        ->assertInertia(fn (Assert $page) => $page
            ->component('posts/simple')
            ->has('posts.data', 10)
            ->missing('posts.meta.total')
            ->where('queries', fn ($queries) => collect($queries)->doesntContain(fn (array $query) => str_contains($query['sql'], 'count(*)'))));
});

it('seeks with a cursor instead of an offset', function () {
    $first = $this->get(route('posts.cursor', ['per_page' => 10]))->inertiaProps('posts');

    $this->get($first['links']['next'])
        ->assertInertia(fn (Assert $page) => $page
            ->component('posts/cursor')
            ->has('posts.data', 10)
            ->where('queries.0.sql', fn (string $sql) => ! str_contains($sql, 'offset') && str_contains($sql, 'where "published_at" <= ? and ("published_at" < ? or')));
});

it('visits every post exactly once when following next cursors', function () {
    // Same timestamp on several rows: only the id tie-breaker keeps the order stable.
    Post::factory(5)->create(['published_at' => now()->subDay()]);

    $seen = [];
    $url = route('posts.cursor', ['per_page' => 10]);

    while ($url !== null) {
        $posts = $this->get($url)->inertiaProps('posts');
        $seen = [...$seen, ...array_column($posts['data'], 'id')];
        $url = $posts['links']['next'];
    }

    expect($seen)->toBe(Post::query()->latestFirst()->pluck('id')->all());
});

it('returns the newest posts first in a stable order', function () {
    $ids = collect($this->get(route('posts.cursor', ['per_page' => 50]))->inertiaProps('posts.data'))->pluck('id')->all();

    expect($ids)->toBe(Post::query()->latestFirst()->pluck('id')->all());
});

it('keeps filters in the pagination links', function () {
    Post::factory()->create(['title' => 'Cursor pagination deep dive', 'category' => PostCategory::Database]);

    $this->get(route('posts.offset', ['search' => 'Cursor pagination', 'category' => 'database']))
        ->assertInertia(fn (Assert $page) => $page
            ->has('posts.data', 1)
            ->where('posts.data.0.title', 'Cursor pagination deep dive')
            ->where('filters.category', 'database'));
});

it('rejects an unknown category', function () {
    $this->get(route('posts.offset', ['category' => 'crypto']))->assertSessionHasErrors('category');
});
