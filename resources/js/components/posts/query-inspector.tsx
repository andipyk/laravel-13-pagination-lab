import { Database } from 'lucide-react';
import type { ExecutedQuery } from '@/types';

/** Shows the SQL the last request executed, so the cost of each strategy is visible, not assumed. */
export function QueryInspector({ queries }: { queries: ExecutedQuery[] }) {
    const total = queries.reduce((sum, query) => sum + query.time_ms, 0);

    return (
        <section
            className="rounded-xl border bg-neutral-950 p-4 text-neutral-200"
            aria-label="Executed queries"
        >
            <header className="mb-3 flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-medium text-neutral-400">
                    <Database className="size-3.5" />
                    Last request · {queries.length}{' '}
                    {queries.length === 1 ? 'query' : 'queries'}
                </span>
                <span className="font-mono text-emerald-400 tabular-nums">
                    {total.toFixed(2)} ms
                </span>
            </header>
            <ol className="space-y-2">
                {queries.map((query, index) => (
                    <li
                        key={index}
                        className="flex gap-3 font-mono text-xs leading-relaxed"
                    >
                        <span className="w-14 shrink-0 text-right text-amber-300 tabular-nums">
                            {query.time_ms.toFixed(2)}ms
                        </span>
                        <code className="break-all text-neutral-300">
                            {query.sql}
                        </code>
                    </li>
                ))}
            </ol>
        </section>
    );
}
