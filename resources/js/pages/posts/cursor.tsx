import { InfiniteScroll } from '@inertiajs/react';
import { PostRow, PostTable } from '@/components/posts/post-table';
import { PostsPage } from '@/components/posts/posts-page';
import { Spinner } from '@/components/ui/spinner';
import { cursor } from '@/routes/posts';
import type { PostIndexProps } from '@/types';

export default function CursorPagination({ posts, ...props }: PostIndexProps) {
    return (
        <PostsPage
            {...props}
            title="Cursor pagination + infinite scroll"
            description={
                <>
                    <code>cursorPaginate()</code> remembers the last row it sent
                    and asks for rows <em>after</em> it, so the database can
                    seek through the <code>(published_at, id)</code> index.
                    Inertia's <code>&lt;InfiniteScroll&gt;</code> merges each
                    page into the list as you scroll.
                </>
            }
        >
            <InfiniteScroll
                data="posts"
                buffer={400}
                loading={() => (
                    <div
                        className="flex justify-center py-6 text-sm text-muted-foreground"
                        role="status"
                    >
                        <Spinner />{' '}
                        <span className="ml-2">Loading more posts…</span>
                    </div>
                )}
            >
                <PostTable empty={posts.data.length === 0}>
                    {posts.data.map((post) => (
                        <PostRow key={post.id} post={post} />
                    ))}
                </PostTable>
            </InfiniteScroll>
            <p
                className="text-sm text-muted-foreground tabular-nums"
                aria-live="polite"
            >
                {posts.data.length.toLocaleString('en-US')} posts loaded · no
                total count, by design
            </p>
        </PostsPage>
    );
}

CursorPagination.layout = {
    breadcrumbs: [{ title: 'Cursor pagination', href: cursor() }],
};
