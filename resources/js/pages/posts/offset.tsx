import { PageLinks } from '@/components/posts/page-links';
import { PostRow, PostTable } from '@/components/posts/post-table';
import { PostsPage } from '@/components/posts/posts-page';
import { offset } from '@/routes/posts';
import type { PostIndexProps } from '@/types';

export default function OffsetPagination({ posts, ...props }: PostIndexProps) {
    const { from, to, total } = posts.meta;

    return (
        <PostsPage
            {...props}
            title="Offset pagination"
            description={
                <>
                    <code>paginate()</code> knows the total, so it can render
                    page numbers. The price is an extra <code>count(*)</code> on
                    every request and an <code>OFFSET</code> that grows with the
                    page number.
                </>
            }
        >
            <PostTable empty={posts.data.length === 0}>
                {posts.data.map((post) => (
                    <PostRow key={post.id} post={post} />
                ))}
            </PostTable>
            <div className="flex flex-col items-start gap-3">
                <p className="text-sm text-muted-foreground tabular-nums">
                    Showing {from ?? 0}–{to ?? 0} of{' '}
                    {total?.toLocaleString('en-US')} posts
                </p>
                {posts.meta.links && <PageLinks links={posts.meta.links} />}
            </div>
        </PostsPage>
    );
}

OffsetPagination.layout = {
    breadcrumbs: [{ title: 'Offset pagination', href: offset() }],
};
