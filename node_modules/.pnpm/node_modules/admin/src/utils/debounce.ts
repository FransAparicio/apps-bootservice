type DebouncedFunction<Args extends unknown[]> = ((
    ...args: Args
) => void) & {
    cancel: () => void;
};

/**
 * Retrasa la ejecución de la función hasta que el usuario deja de escribir.
 */
export function debounce<Args extends unknown[]>(
    handler: (...args: Args) => void,
    delay = 350,
): DebouncedFunction<Args> {
    let timer: ReturnType<typeof setTimeout> | null = null;

    const debounced = (...args: Args): void => {
        if (timer) {
            clearTimeout(timer);
        }

        timer = setTimeout(() => {
            timer = null;
            handler(...args);
        }, delay);
    };

    debounced.cancel = (): void => {
        if (timer) {
            clearTimeout(timer);
            timer = null;
        }
    };

    return debounced;
}
