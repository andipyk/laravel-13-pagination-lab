import axe from 'axe-core';

/** Runs axe on a rendered container and returns readable violations, so a failing test says what is wrong. */
export async function accessibilityViolations(
    container: HTMLElement,
): Promise<string[]> {
    const { violations } = await axe.run(container, {
        // jsdom has no layout engine, so colour contrast cannot be measured here.
        rules: { 'color-contrast': { enabled: false } },
    });

    return violations.map((violation) => `${violation.id}: ${violation.help}`);
}
