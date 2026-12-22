# Laravel 13 Pagination Lab

`paginate()`, `simplePaginate()` and `cursorPaginate()` side by side in a Laravel 13 + Inertia 3 + React 19 app, built with [Laravel Boost](https://github.com/laravel/boost). Every page shows the SQL the request actually ran.

![Offset pagination at page 3,000](docs/offset-page-3000.png)

## What's inside

- 100,000 seeded posts (SQLite), ordered by `published_at DESC, id DESC` with a matching composite index
- **Offset** (`paginate()`): page numbers, `withQueryString()`, search, category filter, per-page
- **Simple** (`simplePaginate()`): previous / next, no `count(*)`
- **Cursor** (`cursorPaginate()`) with Inertia's `<InfiniteScroll>` and `Inertia::scroll()`
- `php artisan app:pagination-benchmark`: median timings at increasing page depth

## The finding

On SQLite 3.45 (via PDO, bound parameters), Laravel's two-column cursor condition

```sql
where ("published_at" < ? or ("published_at" = ? and ("id" < ?)))
```

is planned as an index **SCAN**, so deep cursor pages got slower than offset pages. A redundant upper bound on the leading column (`Post::seekFrom()`) turns it into an index **SEARCH**:

|  page | paginate() | simplePaginate() | cursorPaginate() | + seekFrom() |
| ----: | ---------: | ---------------: | ---------------: | -----------: |
|     1 |    0.41 ms |          0.35 ms |          0.34 ms |      0.37 ms |
| 3,000 |    3.69 ms |          3.02 ms |         10.06 ms |      0.45 ms |

Measured on an Apple M1, 25 rows per page, median of 7 runs. MySQL and PostgreSQL were not tested: run `EXPLAIN` on your own database.

## Run it

```bash
composer install && npm install
cp .env.example .env && php artisan key:generate
touch database/database.sqlite
php artisan migrate --seed   # ~5s for 100k posts
npm run build && php artisan serve
```

Log in with `test@example.com` / `password`, then open **Offset**, **Simple** or **Cursor** in the sidebar.

```bash
php artisan test --compact   # Pest feature tests through Inertia
npm test                     # Vitest + Testing Library + axe for the React components
php artisan app:pagination-benchmark --pages=1,100,1000,3000
```
