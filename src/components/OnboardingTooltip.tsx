import React, { useState } from 'react';
import { X } from 'lucide-react';

const ONBOARDING_KEY = 'deception-doodle-has-seen-onboarding';

const OnboardingTooltip: React.FC = () => {
    const [visible, setVisible] = useState(() => {
        try {
            return !localStorage.getItem(ONBOARDING_KEY);
        } catch {
            return true;
        }
    });

    if (!visible) return null;

    const handleClose = () => {
        try {
            localStorage.setItem(ONBOARDING_KEY, '1');
        } catch {
            // Ignore storage access errors in restricted contexts
        }
        setVisible(false);
    };

    return (
        <div className="hidden md:block fixed top-20 right-4 z-50 bg-white dark:bg-[#162036] border-[3px] border-black dark:border-slate-500 rounded-2xl p-3 w-64 sm:w-72 shadow-[6px_6px_0px_rgba(0,0,0,0.25)] text-black dark:text-slate-100">
            <div className="flex items-start gap-2.5">
                <div className="flex-1">
                    <h4 className="font-black text-xs uppercase tracking-wider mb-0.5">Quick Tip</h4>
                    <p className="text-xs text-gray-700 dark:text-slate-300">Shortcuts: <span className="font-mono font-bold">U</span> undo, <span className="font-mono font-bold">R</span> redo, <span className="font-mono font-bold">C</span> clear.</p>
                </div>
                <button onClick={handleClose} aria-label="Dismiss tooltip" className="btn-icon btn-primary shrink-0">
                    <X className="w-4 h-4 text-black" />
                </button>
            </div>
        </div>
    );
};

export default OnboardingTooltip;
