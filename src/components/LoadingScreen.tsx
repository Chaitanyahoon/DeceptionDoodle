import React, { useEffect, useState } from 'react';
import { ArrowLeft, RotateCcw, Wifi, WifiOff, Zap } from 'lucide-react';
import BrandLogo from './BrandLogo';

interface LoadingScreenProps {
    status: 'connecting' | 'reconnecting' | 'disconnected' | 'error';
    text?: string;
    onRetry?: () => void;
    onBack?: () => void;
}

const LOADING_MESSAGES = [
    'SHARPENING PENCILS...',
    'MIXING COLORS...',
    'SUMMONING ARTISTS...',
    'PREPPING THE CANVAS...',
    'HIDING THE FAKE...'
];

const STATUS_META: Record<
    LoadingScreenProps['status'],
    { label: string; subtitle: string; badgeClass: string; isFailure: boolean }
> = {
    connecting: {
        label: 'Connecting P2P',
        subtitle: 'Establishing direct WebRTC link with the room...',
        badgeClass: 'bg-emerald-100 text-emerald-900',
        isFailure: false
    },
    reconnecting: {
        label: 'Reconnecting',
        subtitle: 'Restoring your seat and canvas state...',
        badgeClass: 'bg-yellow-100 text-yellow-900',
        isFailure: false
    },
    disconnected: {
        label: 'Disconnected',
        subtitle: 'Peer connection closed. Check your network or host room.',
        badgeClass: 'bg-amber-100 text-amber-900',
        isFailure: true
    },
    error: {
        label: 'Connection Failed',
        subtitle: 'Could not reach the room host. Verify the room link or try again.',
        badgeClass: 'bg-red-100 text-red-900',
        isFailure: true
    }
};

const LoadingScreen: React.FC<LoadingScreenProps> = ({ status, text, onRetry, onBack }) => {
    const [msgIndex, setMsgIndex] = useState(0);
    const [timedOutStatus, setTimedOutStatus] = useState<LoadingScreenProps['status'] | null>(null);

    useEffect(() => {
        if (text || STATUS_META[status].isFailure) return;
        const interval = setInterval(() => {
            setMsgIndex((prev) => (prev + 1) % LOADING_MESSAGES.length);
        }, 1600);
        return () => clearInterval(interval);
    }, [status, text]);

    useEffect(() => {
        if (STATUS_META[status].isFailure || !onBack) return;
        const timer = setTimeout(() => setTimedOutStatus(status), 6000);
        return () => clearTimeout(timer);
    }, [status, onBack]);

    const meta = STATUS_META[status];
    const showEscape = !meta.isFailure && Boolean(onBack) && timedOutStatus === status;
    const headline = text || LOADING_MESSAGES[msgIndex];

    return (
        <div
            role="status"
            aria-live="polite"
            className="flex flex-col items-center justify-center min-h-[100dvh] w-full bg-[#1E88E5] relative overflow-hidden px-4 py-8"
        >
            {/* Subtle ambient doodle shapes */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
                <div className="absolute -top-16 -left-16 w-48 h-48 rounded-full bg-white/10 border-[3px] border-black/15 motion-safe:animate-pulse" />
                <div className="absolute -bottom-20 -right-12 w-56 h-56 rounded-[2.5rem] rotate-12 bg-[#FFEB3B]/20 border-[3px] border-black/15" />
            </div>

            <div className="relative z-10 flex flex-col items-center max-w-md w-full gap-6 sm:gap-7">
                <BrandLogo size="lg" />

                <div className="card-cartoon px-6 sm:px-8 py-6 w-full text-center space-y-4">
                    <div className="flex justify-center">
                        <span
                            className={`${meta.badgeClass} text-xs font-black uppercase tracking-wider px-3 py-1 rounded-full inline-flex items-center gap-1.5 border-2 border-black shadow-[2px_2px_0px_#000]`}
                        >
                            {status === 'reconnecting' ? (
                                <Zap size={13} />
                            ) : meta.isFailure ? (
                                <WifiOff size={13} />
                            ) : (
                                <Wifi size={13} />
                            )}
                            {meta.label}
                        </span>
                    </div>

                    <div className="space-y-1.5">
                        <h2
                            key={headline}
                            className={`text-xl sm:text-2xl font-black tracking-tight animate-in fade-in duration-300 ${
                                meta.isFailure ? 'text-red-600' : 'text-black'
                            }`}
                        >
                            {headline}
                        </h2>
                        <p className="text-xs sm:text-sm font-bold text-gray-500">
                            {meta.subtitle}
                        </p>
                    </div>

                    {!meta.isFailure && (
                        <div className="pt-1">
                            <div className="h-4 w-full bg-slate-100 border-[3px] border-black rounded-full overflow-hidden shadow-inner">
                                <div className="h-full w-2/5 rounded-full bg-[#FFEB3B] border-r-[3px] border-black animate-loading-sweep" />
                            </div>
                        </div>
                    )}

                    {(meta.isFailure || showEscape) && (onRetry || onBack) && (
                        <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                            {meta.isFailure && onRetry && (
                                <button
                                    type="button"
                                    onClick={onRetry}
                                    className="flex-1 py-3 px-4 bg-[#FFEB3B] hover:brightness-105 text-black font-black uppercase text-sm rounded-xl border-[3px] border-black shadow-[4px_4px_0px_#000] active:translate-y-0.5 transition-transform inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400"
                                >
                                    <RotateCcw size={16} />
                                    Try Again
                                </button>
                            )}
                            {onBack && (
                                <button
                                    type="button"
                                    onClick={onBack}
                                    className="flex-1 py-3 px-4 bg-white hover:bg-gray-50 text-black font-black uppercase text-sm rounded-xl border-[3px] border-black shadow-[4px_4px_0px_#000] active:translate-y-0.5 transition-transform inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-400"
                                >
                                    <ArrowLeft size={16} />
                                    Back to Lobby
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LoadingScreen;
