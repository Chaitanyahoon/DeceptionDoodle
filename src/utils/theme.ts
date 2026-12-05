import { useCallback, useEffect, useState } from 'react';

export type AppTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'deception-doodle-theme';
const THEME_EVENT = 'deception-doodle-theme-change';

export const getInitialTheme = (): AppTheme => {
    if (typeof window === 'undefined') return 'light';
    if (document.documentElement.classList.contains('dark')) return 'dark';
    try {
        const saved = localStorage.getItem(THEME_STORAGE_KEY);
        if (saved === 'dark' || saved === 'light') return saved;
    } catch {
        // Ignore storage read restrictions
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export const applyTheme = (theme: AppTheme): void => {
    if (typeof document === 'undefined') return;
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
        metaTheme.setAttribute('content', isDark ? '#0B1120' : '#1E88E5');
    }

    try {
        localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
        // Ignore storage write restrictions
    }
    window.dispatchEvent(new CustomEvent<AppTheme>(THEME_EVENT, { detail: theme }));
};

export const useTheme = () => {
    const [theme, setThemeState] = useState<AppTheme>(getInitialTheme);

    useEffect(() => {
        const handleSync = (event: Event) => {
            const next = (event as CustomEvent<AppTheme>).detail;
            if (next === 'light' || next === 'dark') {
                setThemeState(next);
            }
        };
        const handleStorage = (event: StorageEvent) => {
            if (event.key === THEME_STORAGE_KEY && (event.newValue === 'light' || event.newValue === 'dark')) {
                setThemeState(event.newValue);
                document.documentElement.classList.toggle('dark', event.newValue === 'dark');
            }
        };
        window.addEventListener(THEME_EVENT, handleSync);
        window.addEventListener('storage', handleStorage);
        return () => {
            window.removeEventListener(THEME_EVENT, handleSync);
            window.removeEventListener('storage', handleStorage);
        };
    }, []);

    const toggleTheme = useCallback(() => {
        const next: AppTheme = theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        setThemeState(next);
    }, [theme]);

    return { theme, isDark: theme === 'dark', toggleTheme };
};
