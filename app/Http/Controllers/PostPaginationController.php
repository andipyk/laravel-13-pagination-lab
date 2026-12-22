<?php

namespace App\Http\Controllers;

use App\Enums\PostCategory;
use App\Http\Requests\PostIndexRequest;
use App\Http\Resources\PostResource;
use App\Models\Post;
use Closure;
use Illuminate\Contracts\Pagination\Paginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\CursorPaginator;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class PostPaginationController extends Controller
{
    /**
     * Length-aware pagination: page numbers and a total, paid for with a COUNT(*) query.
     */
    public function offset(PostIndexRequest $request): Response
    {
        return $this->render('posts/offset', $request, fn (Builder $posts): Paginator => $posts
            ->paginate($request->perPage())
            ->withQueryString()
            ->onEachSide(1));
    }

    /**
     * Previous / next only: no COUNT(*), still an OFFSET under the hood.
     */
    public function simple(PostIndexRequest $request): Response
    {
        return $this->render('posts/simple', $request, fn (Builder $posts): Paginator => $posts
            ->simplePaginate($request->perPage())
            ->withQueryString());
    }

    /**
     * Keyset pagination for an infinite feed: WHERE (published_at, id) < cursor, no OFFSET.
     */
    public function cursor(PostIndexRequest $request): Response
    {
        return $this->render('posts/cursor', $request, fn (Builder $posts) => $posts
            ->seekFrom(CursorPaginator::resolveCurrentCursor())
            ->cursorPaginate($request->perPage())
            ->withQueryString(), scroll: true);
    }

    /**
     * Run the paginated query and send the SQL it produced along with the page.
     *
     * @param  Closure(Builder<Post>): mixed  $paginate
     */
    private function render(string $component, PostIndexRequest $request, Closure $paginate, bool $scroll = false): Response
    {
        DB::flushQueryLog();
        DB::enableQueryLog();

        $posts = PostResource::collection($paginate(
            Post::query()
                ->select(['id', 'user_id', 'title', 'category', 'reading_minutes', 'published_at'])
                ->with('author:id,name')
                ->filter($request->filters())
                ->latestFirst()
        ));

        return Inertia::render($component, [
            'posts' => $scroll ? Inertia::scroll($posts) : $posts,
            'filters' => [...$request->filters(), 'per_page' => $request->perPage()],
            'categories' => array_map(
                fn (PostCategory $category): array => ['value' => $category->value, 'label' => $category->label()],
                PostCategory::cases(),
            ),
            'perPageOptions' => PostIndexRequest::PER_PAGE_OPTIONS,
            'defaultPerPage' => PostIndexRequest::DEFAULT_PER_PAGE,
            'queries' => Inertia::always(array_map(fn (array $query): array => [
                'sql' => $query['query'],
                'time_ms' => round($query['time'], 2),
            ], DB::getQueryLog())),
        ]);
    }
}
