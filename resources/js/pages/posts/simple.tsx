import { Link } from '@inertiajs/react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PostRow, PostTable } from '@/components/posts/post-table';
import { PostsPage } from '@/components/posts/posts-page';
import { Button } from '@/components/ui/button';
import { simple } from '@/routes/posts';
import type { PostIndexProps } from '@/types';

export default function SimplePagination({ posts, ...props }: PostIndexProps) {
    const { prev, next } = posts.links;

    return (
        <PostsPage
            {...props}
            title="Simple pagination"
            description={
                <>
                    <code>simplePaginate()</code> fetches one extra row to know
                    if there is a next page, and skips the <code>count(*)</code>
                    . No page numbers, but it still uses <code>OFFSET</code>.
                </>
            }
        >
            <PostTable empty={posts.data.length === 0}>
                {posts.data.map((post) => (
                    <PostRow key={post.id} post={post} />
                ))}
            </PostTable>
            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground tabular-nums">
                    Page {posts.meta.current_page}
                </p>
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={!prev}
                        asChild={!!prev}
                    >
                        {prev ? (
                            <Link href={prev} preserveScroll preserveState>
                                <ArrowLeft /> Previous
                            </Link>
                        ) : (
                            <span>
                                <ArrowLeft /> Previous
                            </span>
                        )}
                    </Button>
                    <Button
                        variant="outline"
                        size="sm"
                        disabled={!next}
                        asChild={!!next}
                    >
                        {next ? (
                            <Link href={next} preserveScroll preserveState>
                                Next <ArrowRight />
                            </Link>
                        ) : (
                            <span>
                                Next <ArrowRight />
                            </span>
                        )}
                    </Button>
                </div>
            </div>
        </PostsPage>
    );
}

SimplePagination.layout = {
    breadcrumbs: [{ title: 'Simple pagination', href: simple() }],
};
