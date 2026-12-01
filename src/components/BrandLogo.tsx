import React from 'react';

interface BrandLogoProps {
    size?: 'sm' | 'lg';
}

const BrandLogo: React.FC<BrandLogoProps> = ({ size = 'lg' }) => {
    if (size === 'sm') {
        return (
            <div className="inline-flex items-center gap-2.5 select-none">
                <img
                    src="/logo.png"
                    alt="Deception Doodle logo"
                    className="w-10 h-10 object-contain shrink-0"
                />
                <span className="font-black text-lg tracking-tight text-black">
                    Deception Doodle
                </span>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center gap-2 select-none">
            <img
                src="/logo.png"
                alt="Deception Doodle logo"
                className="w-16 h-16 sm:w-20 sm:h-20 object-contain -rotate-2"
            />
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

export default BrandLogo;
