import { Pencil, MessageSquare, Users } from 'lucide-react';

interface MobileTabsProps {
    activeTab: 'GAME' | 'CHAT' | 'PLAYERS';
    onTabChange: (tab: 'GAME' | 'CHAT' | 'PLAYERS') => void;
    unreadCount: number;
}

const MobileTabs = ({ activeTab, onTabChange, unreadCount }: MobileTabsProps) => {
    const tabs: Array<{
        id: 'GAME' | 'CHAT' | 'PLAYERS';
        label: string;
        ariaLabel: string;
        activeClass: string;
        Icon: typeof Pencil;
    }> = [
        { id: 'GAME', label: 'Draw', ariaLabel: 'Game tab', activeClass: 'bg-yellow-300 border-black shadow-cartoon-sm text-black', Icon: Pencil },
        { id: 'CHAT', label: 'Chat', ariaLabel: 'Chat tab', activeClass: 'bg-blue-300 border-black shadow-cartoon-sm text-black', Icon: MessageSquare },
        { id: 'PLAYERS', label: 'Players', ariaLabel: 'Players tab', activeClass: 'bg-green-300 border-black shadow-cartoon-sm text-black', Icon: Users }
    ];

    return (
        <nav
            aria-label="Room sections"
            className="lg:hidden h-16 bg-white dark:bg-[#162036] border-t-[3px] border-black dark:border-slate-600 flex items-center justify-around px-3 z-50 shrink-0 shadow-[0px_-4px_0px_rgba(0,0,0,0.08)] transition-colors duration-200"
        >
            {tabs.map(({ id, label, ariaLabel, activeClass, Icon }) => {
                const isActive = activeTab === id;
                return (
                    <button
                        key={id}
                        type="button"
                        aria-label={ariaLabel}
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => onTabChange(id)}
                        className={`relative flex flex-col items-center justify-center gap-0.5 px-3 py-1 rounded-xl transition-colors ${
                            isActive ? 'text-black dark:text-white' : 'text-gray-500 dark:text-slate-400'
                        }`}
                    >
                        <div className={`px-3 py-1 rounded-xl border-2 transition-colors ${isActive ? activeClass : 'border-transparent'}`}>
                            <Icon size={19} strokeWidth={isActive ? 2.75 : 2} />
                        </div>
                        <span className="text-[10px] font-black leading-none">{label}</span>
                        {id === 'CHAT' && unreadCount > 0 && !isActive && (
                            <span className="absolute top-0.5 right-1 min-w-[18px] h-[18px] px-1 bg-red-500 border-2 border-white dark:border-slate-800 rounded-full flex items-center justify-center text-[10px] font-black text-white">
                                {unreadCount > 9 ? '9+' : unreadCount}
                            </span>
                        )}
                    </button>
                );
            })}
        </nav>
    );
};

export default MobileTabs;
