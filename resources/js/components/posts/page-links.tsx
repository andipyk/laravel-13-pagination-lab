import { Link } from '@inertiajs/react';
import { cn } from '@/lib/utils';
import type { PaginatorLink } from '@/types';

/** Renders Laravel's `meta.links` as Inertia links; `preserveScroll` keeps the table in view. */
export function PageLinks({ links }: { links: PaginatorLink[] }) {
    return (
        <nav
            className="flex flex-wrap items-center gap-1"
            aria-label="Pagination"
        >
            {links.map((link, index) => {
                const label = link.label
                    .replace('&laquo; ', '← ')
                    .replace(' &raquo;', ' →');
                const className = cn(
                    'min-w-9 rounded-md border px-3 py-1.5 text-center text-sm tabular-nums',
                    link.active &&
                        'border-foreground bg-foreground text-background',
                    !link.url && 'pointer-events-none opacity-40',
                );

                return link.url ? (
                    <Link
                        key={index}
                        href={link.url}
                        preserveScroll
                        preserveState
                        className={className}
                        aria-current={link.active ? 'page' : undefined}
                    >
                        {label}
                    </Link>
                ) : (
                    <span
                        key={index}
                        className={className}
                        aria-disabled="true"
                    >
                        {label}
                    </span>
                );
            })}
        </nav>
    );
}
