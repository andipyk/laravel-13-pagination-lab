import { router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import type { CategoryOption, PostFilters as Filters } from '@/types';

const ALL = 'all';

export const SEARCH_DEBOUNCE_MS = 300;

type Props = {
    filters: Filters;
    categories: CategoryOption[];
    perPageOptions: number[];
    defaultPerPage: number;
};

export function PostFilters({
    filters,
    categories,
    perPageOptions,
    defaultPerPage,
}: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(
        () => () => {
            if (debounce.current) {
                clearTimeout(debounce.current);
            }
        },
        [],
    );

    const apply = (changes: Partial<Filters>) => {
        const next = { ...filters, search, ...changes };

        // A filter change starts a new result set: drop page/cursor and replace merged scroll data.
        // `reset` turns the visit into a partial reload, so every prop that changes must be listed in `only`.
        router.get(
            window.location.pathname,
            {
                search: next.search || undefined,
                category: next.category || undefined,
                per_page:
                    next.per_page === defaultPerPage
                        ? undefined
                        : next.per_page,
            },
            {
                only: ['posts', 'filters'],
                reset: ['posts'],
                preserveState: true,
                preserveScroll: true,
                replace: true,
            },
        );
    };

    const onSearchChange = (value: string) => {
        setSearch(value);

        if (debounce.current) {
            clearTimeout(debounce.current);
        }

        debounce.current = setTimeout(
            () => apply({ search: value }),
            SEARCH_DEBOUNCE_MS,
        );
    };

    return (
        <div
            className="flex flex-col gap-2 sm:flex-row"
            role="search"
            aria-label="Filter posts"
        >
            <div className="relative flex-1">
                <Search
                    className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                />
                <Input
                    type="search"
                    value={search}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Search titles…"
                    className="pl-9"
                    aria-label="Search titles"
                />
            </div>
            <Select
                value={filters.category ?? ALL}
                onValueChange={(value) =>
                    apply({ category: value === ALL ? null : value })
                }
            >
                <SelectTrigger className="sm:w-44" aria-label="Category">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value={ALL}>All categories</SelectItem>
                    {categories.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                            {category.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Select
                value={String(filters.per_page)}
                onValueChange={(value) => apply({ per_page: Number(value) })}
            >
                <SelectTrigger className="sm:w-32" aria-label="Rows per page">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {perPageOptions.map((option) => (
                        <SelectItem key={option} value={String(option)}>
                            {option} / page
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}
