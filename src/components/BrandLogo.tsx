import React from 'react';

interface BrandLogoProps {
    size?: 'sm' | 'lg';
}

const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'lg' }) => {
    if (size === 'sm') {
        return (
            <div className="inline-flex items-center gap-2.5 select-none">
                <div className="w-10 h-10 rounded-xl bg-[#FFEB3B] border-[3px] border-black shadow-[3px_3px_0px_#000] flex items-center justify-center shrink-0">
                    <LogoMark className="w-6 h-6" />
                </div>
                <span className="font-black text-lg tracking-tight text-black">
                    Deception Doodle
                </span>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center gap-2 select-none">
            <div className="relative flex items-center justify-center">
                <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#FFEB3B] border-[3px] border-black shadow-[4px_4px_0px_#000] -rotate-3 flex items-center justify-center">
                    <LogoMark className="w-9 h-9 sm:w-10 sm:h-10" />
                </div>
            </div>
            <div className="text-center leading-none">
                <h1
                    className="text-4xl sm:text-5xl font-black tracking-tight text-white drop-shadow-[3px_3px_0px_#000]"
                    style={{ WebkitTextStroke: '2px black' }}
                >
                    DECEPTION
                </h1>
                <span
                    className="inline-block mt-1 px-3 py-0.5 rounded-xl bg-[#FFEB3B] border-[3px] border-black shadow-[3px_3px_0px_#000] text-xl sm:text-2xl font-black tracking-tight text-black -rotate-1"
                >
                    DOODLE
                </span>
            </div>
        </div>
    );
};

const LogoMark: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
        {/* Doodle Squiggle */}
        <path
            d="M10 48 Q20 38 28 46 T48 42"
            fill="none"
            stroke="#111827"
            strokeWidth="4.5"
            strokeLinecap="round"
        />
        {/* Domino Spy Mask */}
        <path
            d="M14 24 C14 17, 50 17, 50 24 C50 32, 39 33, 32 28 C25 33, 14 32, 14 24 Z"
            fill="#FFFFFF"
            stroke="#111827"
            strokeWidth="3.5"
            strokeLinejoin="round"
        />
        <circle cx="24" cy="24.5" r="3" fill="#111827" />
        <circle cx="40" cy="24.5" r="3" fill="#111827" />
        {/* Pencil Accent */}
        <g transform="translate(39, 9) rotate(35)">
            <rect x="0" y="0" width="8" height="22" rx="2" fill="#F97316" stroke="#111827" strokeWidth="3" />
            <polygon points="0,22 8,22 4,29" fill="#FDE68A" stroke="#111827" strokeWidth="2.5" strokeLinejoin="round" />
        </g>
    </svg>
);

export default BrandLogo;
