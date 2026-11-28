import { Link } from '@inertiajs/react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn } from '@/lib/utils';
import { cursor, offset, simple } from '@/routes/posts';

const strategies = [
    { title: 'Offset', method: 'paginate()', route: offset },
    { title: 'Simple', method: 'simplePaginate()', route: simple },
    {
        title: 'Cursor + infinite scroll',
        method: 'cursorPaginate()',
        route: cursor,
    },
];

export function StrategyTabs() {
    const { isCurrentUrl } = useCurrentUrl();

    return (
        <nav
            className="inline-flex flex-wrap gap-1 rounded-lg bg-muted p-1"
            aria-label="Pagination strategy"
        >
            {strategies.map(({ title, method, route }) => (
                <Link
                    key={title}
                    href={route()}
                    prefetch
                    className={cn(
                        'rounded-md px-3 py-1.5 text-sm transition-colors',
                        isCurrentUrl(route())
                            ? 'bg-background font-medium shadow-sm'
                            : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    {title}{' '}
                    <code className="ml-1 text-xs opacity-70">{method}</code>
                </Link>
            ))}
        </nav>
    );
}
