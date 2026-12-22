export type Post = {
    id: number;
    title: string;
    category: string;
    reading_minutes: number;
    published_at: string;
    author?: string;
};

export type PostFilters = {
    search: string | null;
    category: string | null;
    per_page: number;
};

export type CategoryOption = { value: string; label: string };

export type ExecutedQuery = { sql: string; time_ms: number };

export type PaginatorLink = {
    url: string | null;
    label: string;
    active: boolean;
};

/** Shape of a JsonResource collection wrapped around Laravel's paginators. */
export type PaginatedPosts = {
    data: Post[];
    links: {
        first: string | null;
        last?: string | null;
        prev: string | null;
        next: string | null;
    };
    meta: {
        path: string;
        per_page: number;
        current_page?: number;
        from?: number | null;
        to?: number | null;
        total?: number;
        last_page?: number;
        links?: PaginatorLink[];
        next_cursor?: string | null;
        prev_cursor?: string | null;
    };
};

export type PostIndexProps = {
    posts: PaginatedPosts;
    filters: PostFilters;
    categories: CategoryOption[];
    perPageOptions: number[];
    defaultPerPage: number;
    queries: ExecutedQuery[];
};
