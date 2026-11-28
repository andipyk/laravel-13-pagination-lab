<?php

namespace App\Models;

use App\Enums\PostCategory;
use Database\Factories\PostFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Pagination\Cursor;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string $title
 * @property PostCategory $category
 * @property int $reading_minutes
 * @property Carbon $published_at
 */
#[Fillable(['user_id', 'title', 'category', 'reading_minutes', 'published_at'])]
class Post extends Model
{
    /** @use HasFactory<PostFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<User, $this>
     */
    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Newest first, with the primary key as a unique tie-breaker so every page is stable.
     *
     * @param  Builder<Post>  $query
     */
    #[Scope]
    protected function latestFirst(Builder $query): void
    {
        $query->orderByDesc('published_at')->orderByDesc('id');
    }

    /**
     * Give the database a range on the leading index column before cursorPaginate() adds its own condition.
     *
     * Laravel compiles the cursor as `published_at < ? or (published_at = ? and id < ?)`. With bound
     * parameters, SQLite 3.45 plans that OR as a full index SCAN. The redundant bound below lets it
     * SEARCH the (published_at, id) index instead, without changing which rows match.
     *
     * @param  Builder<Post>  $query
     */
    #[Scope]
    protected function seekFrom(Builder $query, ?Cursor $cursor): void
    {
        $query->when($cursor?->parameter('published_at'), fn (Builder $query, string $publishedAt) => $query->where(
            'published_at',
            $cursor->pointsToPreviousItems() ? '>=' : '<=',
            $publishedAt,
        ));
    }

    /**
     * @param  Builder<Post>  $query
     * @param  array{search?: string|null, category?: string|null}  $filters
     */
    #[Scope]
    protected function filter(Builder $query, array $filters): void
    {
        $query
            ->when($filters['search'] ?? null, fn (Builder $query, string $search) => $query->where('title', 'like', "%{$search}%"))
            ->when($filters['category'] ?? null, fn (Builder $query, string $category) => $query->where('category', $category));
    }

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'category' => PostCategory::class,
            'published_at' => 'datetime',
        ];
    }
}
