import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import type { Post } from '@/types';

export function PostRow({ post }: { post: Post }) {
    return (
        <tr className="border-b last:border-0 hover:bg-muted/40">
            <td className="py-2.5 pr-3 pl-4 font-mono text-xs text-muted-foreground tabular-nums">
                #{post.id}
            </td>
            <td className="py-2.5 pr-3 font-medium">{post.title}</td>
            <td className="py-2.5 pr-3">
                <Badge variant="secondary">{post.category}</Badge>
            </td>
            <td className="hidden py-2.5 pr-3 text-muted-foreground md:table-cell">
                {post.author}
            </td>
            <td className="py-2.5 pr-4 text-right whitespace-nowrap text-muted-foreground tabular-nums">
                {post.published_at}
            </td>
        </tr>
    );
}

export function PostTable({
    children,
    empty,
}: {
    children: ReactNode;
    empty: boolean;
}) {
    return (
        <div className="overflow-hidden rounded-xl border">
            <table className="w-full text-sm">
                <caption className="sr-only">Posts</caption>
                <thead className="border-b bg-muted/50 text-left text-xs tracking-wide text-muted-foreground uppercase">
                    <tr>
                        <th scope="col" className="py-2 pr-3 pl-4 font-medium">
                            ID
                        </th>
                        <th scope="col" className="py-2 pr-3 font-medium">
                            Title
                        </th>
                        <th scope="col" className="py-2 pr-3 font-medium">
                            Category
                        </th>
                        <th
                            scope="col"
                            className="hidden py-2 pr-3 font-medium md:table-cell"
                        >
                            Author
                        </th>
                        <th
                            scope="col"
                            className="py-2 pr-4 text-right font-medium"
                        >
                            Published
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {children}
                    {empty && (
                        <tr>
                            <td
                                colSpan={5}
                                className="py-12 text-center text-muted-foreground"
                            >
                                No posts match these filters.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}
