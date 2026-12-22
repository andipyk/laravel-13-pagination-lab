import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { accessibilityViolations } from '@/test/axe';
import { PostFilters, SEARCH_DEBOUNCE_MS } from './post-filters';

const { get } = vi.hoisted(() => ({ get: vi.fn() }));

vi.mock('@inertiajs/react', () => ({ router: { get } }));

const props = {
    filters: { search: null, category: null, per_page: 25 },
    categories: [{ value: 'database', label: 'Database' }],
    perPageOptions: [10, 25, 50],
    defaultPerPage: 25,
};

const searchBox = () =>
    screen.getByRole('searchbox', { name: 'Search titles' });

describe('PostFilters', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        get.mockClear();
    });

    afterEach(() => vi.useRealTimers());

    it('sends one request after the user stops typing', () => {
        render(<PostFilters {...props} />);

        fireEvent.change(searchBox(), { target: { value: 'c' } });
        fireEvent.change(searchBox(), { target: { value: 'cu' } });
        fireEvent.change(searchBox(), { target: { value: 'cursor' } });
        vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS - 1);

        expect(get).not.toHaveBeenCalled();

        vi.advanceTimersByTime(1);

        expect(get).toHaveBeenCalledTimes(1);
        expect(get).toHaveBeenCalledWith(
            window.location.pathname,
            { search: 'cursor', category: undefined, per_page: undefined },
            expect.objectContaining({
                only: ['posts', 'filters'],
                reset: ['posts'],
            }),
        );
    });

    it('keeps a non-default page size in the request', () => {
        render(
            <PostFilters
                {...props}
                filters={{ ...props.filters, per_page: 50 }}
            />,
        );

        fireEvent.change(searchBox(), { target: { value: 'index' } });
        vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS);

        expect(get.mock.calls[0][1]).toEqual({
            search: 'index',
            category: undefined,
            per_page: 50,
        });
    });

    it('does not send a request after it has been unmounted', () => {
        const { unmount } = render(<PostFilters {...props} />);

        fireEvent.change(searchBox(), { target: { value: 'late' } });
        unmount();
        vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS);

        expect(get).not.toHaveBeenCalled();
    });

    it('has no detectable accessibility violations', async () => {
        vi.useRealTimers();
        const { container } = render(<PostFilters {...props} />);

        expect(await accessibilityViolations(container)).toEqual([]);
    });
});
