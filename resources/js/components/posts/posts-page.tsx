import { Head } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { PostFilters } from '@/components/posts/post-filters';
import { QueryInspector } from '@/components/posts/query-inspector';
import { StrategyTabs } from '@/components/posts/strategy-tabs';
import type { PostIndexProps } from '@/types';

type Props = Omit<PostIndexProps, 'posts'> & {
    title: string;
    description: ReactNode;
    children: ReactNode;
};

export function PostsPage({
    title,
    description,
    children,
    queries,
    ...filterProps
}: Props) {
    return (
        <>
            <Head title={title} />
            <div className="flex flex-1 flex-col gap-4 p-4">
                <StrategyTabs />
                <div>
                    <h1 className="text-xl font-semibold tracking-tight">
                        {title}
                    </h1>
                    <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
                        {description}
                    </p>
                </div>
                <PostFilters {...filterProps} />
                <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_26rem]">
                    <div className="min-w-0 space-y-4">{children}</div>
                    <div className="xl:sticky xl:top-4 xl:self-start">
                        <QueryInspector queries={queries} />
                    </div>
                </div>
            </div>
        </>
    );
}
