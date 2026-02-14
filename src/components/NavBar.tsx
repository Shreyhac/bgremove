import React from 'react';
import { NavLink } from 'react-router-dom';

const NavBar: React.FC = () => {
    return (
        <nav className="fixed top-0 left-0 right-0 h-[var(--header-height)] bg-white shadow-sm z-50 flex-center">
            <div className="container w-full h-full flex items-center justify-between px-6">
                <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                    MobiKwik
                </div>
                <div className="flex gap-6">
                    <NavLink
                        to="/"
                        className={({ isActive }) =>
                            `text-navy font-semibold hover:text-primary transition-colors ${isActive ? 'text-primary border-b-2 border-primary' : ''}`
                        }
                    >
                        Home
                    </NavLink>
                    <NavLink
                        to="/analytics"
                        className={({ isActive }) =>
                            `text-navy font-semibold hover:text-primary transition-colors ${isActive ? 'text-primary border-b-2 border-primary' : ''}`
                        }
                    >
                        Analytics
                    </NavLink>
                </div>
            </div>
        </nav>
    );
};

export default NavBar;
