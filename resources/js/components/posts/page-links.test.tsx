import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { accessibilityViolations } from '@/test/axe';
import { PageLinks } from './page-links';
import { PostRow, PostTable } from './post-table';

vi.mock('@inertiajs/react', () => ({
    Link: ({
        href,
        children,
        preserveScroll: _scroll,
        preserveState: _state,
        ...rest
    }: {
        href: string;
        children: ReactNode;
        preserveScroll?: boolean;
        preserveState?: boolean;
    }) => (
        <a href={href} {...rest}>
            {children}
        </a>
    ),
}));

const links = [
    { url: null, label: '&laquo; Previous', active: false },
    { url: '/posts/offset?page=1', label: '1', active: true },
    { url: '/posts/offset?page=2', label: '2', active: false },
    { url: '/posts/offset?page=2', label: 'Next &raquo;', active: false },
];

describe('PageLinks', () => {
    it('marks the current page for assistive technology', () => {
        render(<PageLinks links={links} />);

        expect(screen.getByRole('link', { name: '1' })).toHaveAttribute(
            'aria-current',
            'page',
        );
        expect(screen.getByRole('link', { name: '2' })).not.toHaveAttribute(
            'aria-current',
        );
    });

    it('renders a page without a url as disabled text, not a link', () => {
        render(<PageLinks links={links} />);

        expect(screen.queryByRole('link', { name: /Previous/ })).toBeNull();
        expect(screen.getByText('← Previous')).toHaveAttribute(
            'aria-disabled',
            'true',
        );
    });

    it('has no detectable accessibility violations', async () => {
        const { container } = render(
            <>
                <PostTable empty={false}>
                    <PostRow
                        post={{
                            id: 1,
                            title: 'Cursor pagination deep dive',
                            category: 'Database',
                            reading_minutes: 4,
                            published_at: '2026-11-28',
                            author: 'Andi',
                        }}
                    />
                </PostTable>
                <PageLinks links={links} />
            </>,
        );

        expect(await accessibilityViolations(container)).toEqual([]);
    });
});
