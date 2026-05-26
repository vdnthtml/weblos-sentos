import React from 'react';
import { NavItem } from '../../types';

const navItems: NavItem[] = [
    { id: 'cofounder', label: 'Helixar', href: '#cofounder' },
    { id: 'use-cases', label: 'Use cases', href: '#use-cases' },
    { id: 'product', label: 'Product', href: '#product' },
    { id: 'command-center', label: 'Command Center', href: '#command-center' },
    { id: 'agents', label: 'Agents', href: '#agents' },
    { id: 'integrations', label: 'Integrations', href: '#integrations' },
    { id: 'results', label: 'Results', href: '#results' },
    { id: 'blog', label: 'Blog', href: '#blog' },
];

interface SidebarProps {
    activeSection: string;
    onNavigate: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeSection, onNavigate }) => {
    return (
        <aside
            className="w-full md:w-60 lg:w-[270px] xl:w-[18vw] xl:max-w-[320px] flex-shrink-0 h-full flex flex-col justify-between border-r border-gray-200 bg-white z-20 transition-all duration-300"
            style={{ paddingLeft: '50px', paddingRight: '50px', paddingTop: '3px', paddingBottom: '3px' }}
        >
            <div className="sidebar-brand-slot">
                <button
                    type="button"
                    onClick={() => onNavigate('cofounder')}
                    className="sidebar-brand-button"
                    aria-label="Go to Helixar home"
                >
                    <img
                        src="/images/helixar-brand-mark-transparent.png"
                        alt="Helixar"
                        className="sidebar-brand-mark"
                    />
                </button>
            </div>

            {/* Navigation - At the bottom, positioned more to the right */}
            <nav className="flex flex-col gap-2 pb-4 overflow-y-auto custom-scrollbar pl-4">
                {navItems.map((item) => (
                    <a
                        key={item.id}
                        href={item.href}
                        onClick={(e) => {
                            e.preventDefault();
                            onNavigate(item.id);
                        }}
                        className={`
              text-[15px] font-normal transition-all duration-200 block py-0.5
              ${activeSection === item.id
                                ? 'text-gray-900'
                                : 'text-gray-400 hover:text-gray-900'}
            `}
                    >
                        {item.label}
                    </a>
                ))}
            </nav>

        </aside>
    );
};

export default Sidebar;
