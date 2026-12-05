import React, { useState, useEffect, useRef } from 'react';
import { Send } from 'lucide-react';
import type { ChatMessage } from '../network/types';
import { getHintMeta } from '../utils/gameLogic';

interface ChatPanelProps {
    messages: ChatMessage[];
    onSendMessage: (text: string) => void;
    myPlayerId: string;
    drawerId?: string; // To disable guessing if you are drawing
    hint?: string;
    isSpectator?: boolean;
}

const ChatPanel: React.FC<ChatPanelProps> = ({
    messages,
    onSendMessage,
    myPlayerId,
    drawerId,
    hint,
    isSpectator = false
}) => {
    const [input, setInput] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const isDrawer = drawerId === myPlayerId;
    const isReadOnly = isDrawer || isSpectator;
    const hintMeta = !isReadOnly ? getHintMeta(hint) : null;
    const typedLength = input.trim().length;
    const targetLength = hint?.length ?? 0;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isReadOnly) return;
        onSendMessage(input.trim());
        setInput('');
    };

    return (
        <div className="flex flex-col h-full overflow-hidden bg-transparent">
            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-1.5 relative" role="log" aria-live="polite">
                {messages.map((msg) => {
                    const isSystemOutcome =
                        msg.type === 'SYSTEM' &&
                        (msg.text.includes('guessed the word') ||
                            msg.text.includes('caught') ||
                            msg.text.includes('escaped') ||
                            msg.text.startsWith('Game Started!'));

                    return (
                        <div
                            key={msg.id}
                            className={`text-sm break-words ${
                                msg.type === 'SYSTEM'
                                    ? isSystemOutcome
                                        ? 'text-xs font-extrabold text-center py-1 px-2.5 my-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                                        : 'text-xs font-bold text-center py-1 text-gray-500 dark:text-slate-400 border-b border-dashed border-gray-200/80 dark:border-slate-700/70'
                                    : msg.type === 'GUESS' && msg.isCorrect
                                      ? 'text-green-600 dark:text-emerald-400 font-bold'
                                      : 'text-black dark:text-slate-100'
                            }`}
                        >
                            {msg.type === 'SYSTEM' ? (
                                <span>{msg.text}</span>
                            ) : (
                                <>
                                    <span
                                        className={`${
                                            msg.playerId === myPlayerId
                                                ? 'text-purple-600 dark:text-sky-400'
                                                : 'text-gray-600 dark:text-slate-400'
                                        } font-black mr-2`}
                                    >
                                        {msg.playerName}:
                                    </span>
                                    <span
                                        className={
                                            msg.isCorrect
                                                ? 'text-green-600 dark:text-emerald-400 font-bold'
                                                : 'text-gray-900 dark:text-slate-100 font-medium'
                                        }
                                    >
                                        {msg.text}
                                    </span>
                                </>
                            )}
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Active Word Length Strip for Guessers */}
            {hintMeta && (
                <div className="px-4 pt-2 pb-0 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0 truncate font-mono font-black text-black dark:text-slate-100">
                        {hintMeta.words.map((segment, idx) => (
                            <span key={idx} className="tracking-[0.2em]">
                                {segment}
                            </span>
                        ))}
                    </div>
                    <span className="bg-[#FFEB3B] border-2 border-black rounded-md px-1.5 py-0.5 font-mono font-black text-[11px] text-black shrink-0">
                        {hintMeta.countLabel} letters
                    </span>
                </div>
            )}

            {/* Input Area */}
            <form onSubmit={handleSubmit} className="p-4 pt-2 bg-transparent">
                <div className="flex items-center gap-2">
                    <div className="relative flex-1 flex items-center min-w-0">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder={
                                isSpectator
                                    ? 'Spectating: chat is read-only'
                                    : isDrawer
                                      ? 'Drawing mode: chat is paused'
                                      : 'Type your guess here...'
                            }
                            className={`w-full bg-white dark:bg-slate-800 border-2 border-black dark:border-slate-500 rounded-xl py-3 pl-3.5 ${
                                hintMeta ? 'pr-16' : 'pr-3.5'
                            } text-black dark:text-slate-100 placeholder-gray-400 dark:placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-purple-200 dark:focus:ring-sky-500/40 shadow-[2px_2px_0px_var(--shadow-ink)] ${isReadOnly ? 'opacity-60 cursor-not-allowed' : 'opacity-100'}`}
                            disabled={isReadOnly}
                            aria-disabled={isReadOnly}
                        />
                        {hintMeta && (
                            <span
                                aria-label={`Typed ${typedLength} of ${targetLength} characters`}
                                className={`absolute right-2 px-1.5 py-0.5 rounded-md border font-mono font-black text-[11px] pointer-events-none ${
                                    typedLength === targetLength
                                        ? 'bg-emerald-100 dark:bg-emerald-900/70 border-emerald-500 text-emerald-800 dark:text-emerald-200'
                                        : 'bg-slate-100 dark:bg-slate-700 border-gray-300 dark:border-slate-500 text-gray-600 dark:text-slate-200'
                                }`}
                            >
                                {typedLength}/{targetLength}
                            </span>
                        )}
                    </div>
                    <button
                        type="submit"
                        disabled={isReadOnly}
                        aria-disabled={isReadOnly}
                        aria-label="Send message"
                        className="btn-primary shrink-0 w-10 h-10 p-0 rounded-xl flex items-center justify-center active:translate-y-[2px]"
                    >
                        <Send size={16} className="text-black" />
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ChatPanel;
