<?php

namespace App\Console\Commands;

use App\Models\Post;
use Closure;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Pagination\Cursor;
use Illuminate\Pagination\Paginator;

#[Signature('app:pagination-benchmark {--per-page=25} {--runs=7} {--pages=1,100,1000,3000}')]
#[Description('Compare paginate(), simplePaginate() and cursorPaginate() at increasing page depth')]
class PaginationBenchmark extends Command
{
    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $perPage = (int) $this->option('per-page');
        $runs = (int) $this->option('runs');
        $pages = array_map('intval', explode(',', (string) $this->option('pages')));

        $this->line(sprintf('posts: %s rows · %d per page · median of %d runs', number_format(Post::count()), $perPage, $runs));

        $rows = array_map(function (int $page) use ($perPage, $runs): array {
            $cursor = $this->cursorForPage($page, $perPage);

            return [
                number_format($page),
                $this->median($runs, fn () => Post::query()->latestFirst()->paginate($perPage, page: $page)),
                $this->median($runs, fn () => Post::query()->latestFirst()->simplePaginate($perPage, page: $page)),
                $this->median($runs, fn () => Post::query()->latestFirst()->cursorPaginate($perPage, cursor: $cursor)),
                $this->median($runs, fn () => Post::query()->latestFirst()->seekFrom($cursor)->cursorPaginate($perPage, cursor: $cursor)),
            ];
        }, $pages);

        $this->table(['page', 'paginate() ms', 'simplePaginate() ms', 'cursorPaginate() ms', '+ seekFrom() ms'], $rows);

        return self::SUCCESS;
    }

    /**
     * Build the cursor a user would hold after scrolling to the given page.
     */
    private function cursorForPage(int $page, int $perPage): ?Cursor
    {
        if ($page === 1) {
            return null;
        }

        $lastRowOfPreviousPage = Post::query()->latestFirst()
            ->offset(($page - 1) * $perPage - 1)
            ->first(['id', 'published_at']);

        return new Cursor([
            'published_at' => $lastRowOfPreviousPage->getRawOriginal('published_at'),
            'id' => $lastRowOfPreviousPage->id,
        ]);
    }

    /**
     * @param  Closure(): mixed  $callback
     */
    private function median(int $runs, Closure $callback): string
    {
        $callback(); // warm the page cache so the first run is not an outlier

        $timings = [];

        for ($run = 0; $run < $runs; $run++) {
            Paginator::currentPageResolver(fn (): int => 1);
            $start = hrtime(true);
            $callback();
            $timings[] = (hrtime(true) - $start) / 1e6;
        }

        sort($timings);

        return number_format($timings[intdiv($runs, 2)], 2);
    }
}
