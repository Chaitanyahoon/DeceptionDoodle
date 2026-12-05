import React from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../utils/theme';

interface ThemeToggleProps {
    className?: string;
    compact?: boolean;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '', compact = false }) => {
    const { isDark, toggleTheme } = useTheme();

    return (
        <button
            type="button"
            onClick={toggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Studio'}
            className={`${
                compact
                    ? 'btn-icon border-2 border-black dark:border-slate-500 bg-white dark:bg-slate-800 text-black dark:text-yellow-300 hover:bg-yellow-100 dark:hover:bg-slate-700'
                    : 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border-[3px] border-black dark:border-slate-500 bg-white dark:bg-[#162036] text-black dark:text-yellow-300 shadow-[3px_3px_0px_var(--shadow-ink)] hover:-translate-y-0.5 active:translate-y-0'
            } transition-transform duration-150 font-black text-xs ${className}`}
        >
            <motion.span
                key={isDark ? 'sun' : 'moon'}
                initial={{ rotate: -25, scale: 0.75, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="inline-flex items-center justify-center"
            >
                {isDark ? <Sun size={compact ? 18 : 15} /> : <Moon size={compact ? 18 : 15} />}
            </motion.span>
            {!compact && <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>}
        </button>
    );
};

export default ThemeToggle;
