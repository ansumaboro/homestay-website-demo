/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Compass, Menu, X, ShieldAlert, CalendarRange } from 'lucide-react';

interface HeaderProps {
  activeView: string;
  onNavigate: (view: string) => void;
  isAdminLoggedIn: boolean;
  onLogoutAdmin: () => void;
}

export default function Header({ activeView, onNavigate, isAdminLoggedIn, onLogoutAdmin }: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'rooms', label: 'Suites & Cottages' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'about', label: 'Our Story' },
    { id: 'reviews', label: 'Guest Book' },
    { id: 'contact', label: 'Contact' }
  ];

  return (
    <header id="app-header" className="sticky top-0 z-40 w-full border-b border-stone-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl h-20 items-center justify-between px-6">
        
        {/* Brand Logo */}
        <button 
          id="btn-logo"
          onClick={() => onNavigate('home')} 
          className="flex items-center gap-3 text-left focus:outline-none group"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-800 text-stone-100 transition-all group-hover:bg-amber-900 shadow-md shadow-amber-800/20">
            <Compass className="h-6 w-6" />
          </div>
          <div>
            <span className="font-display text-xl font-bold tracking-tight text-amber-950 block">Bella Vista</span>
            <span className="text-[10px] uppercase tracking-widest text-amber-800 font-semibold block -mt-1 font-mono">Retreat</span>
          </div>
        </button>

        {/* Desktop Nav Items */}
        <nav className="hidden md:flex items-center gap-8">
          {navItems.map((item) => (
            <button
              id={`nav-item-${item.id}`}
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`font-display text-sm font-medium tracking-wide transition-colors ${
                activeView === item.id 
                  ? 'text-amber-800 border-b-2 border-amber-800 py-1' 
                  : 'text-stone-600 hover:text-amber-800 py-1'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-4">
          <button
            id="btn-nav-booking"
            onClick={() => onNavigate('booking')}
            className="flex items-center gap-2 rounded-xl bg-amber-800 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-amber-950/10 transition-all hover:bg-amber-900 active:scale-95"
          >
            <CalendarRange className="h-4 w-4" />
            Reserve Stay
          </button>

          {isAdminLoggedIn ? (
            <div className="flex items-center gap-2 border-l border-stone-200 pl-4">
              <button
                id="btn-nav-admin"
                onClick={() => onNavigate('admin')}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-100/80 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
              >
                <ShieldAlert className="h-3.5 w-3.5" />
                Admin
              </button>
              <button
                id="btn-nav-logout"
                onClick={onLogoutAdmin}
                className="text-stone-400 hover:text-red-600 text-xs font-medium cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              id="btn-nav-admin-login"
              onClick={() => onNavigate('admin')}
              className="text-stone-400 hover:text-amber-800 text-xs font-medium border-l border-stone-200 pl-4 py-1"
            >
              Hosts Portal
            </button>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          id="btn-mobile-menu"
          onClick={() => setIsOpen(!isOpen)}
          className="rounded-lg p-2 text-stone-600 hover:bg-stone-100 hover:text-stone-900 md:hidden focus:outline-none"
        >
          {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div id="mobile-nav-drawer" className="border-t border-stone-200 bg-white px-6 py-4 md:hidden shadow-xl">
          <div className="flex flex-col gap-4">
            {navItems.map((item) => (
              <button
                id={`mobile-nav-${item.id}`}
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setIsOpen(false);
                }}
                className={`text-left font-display text-base font-semibold py-1.5 transition-colors ${
                  activeView === item.id ? 'text-amber-800' : 'text-stone-600'
                }`}
              >
                {item.label}
              </button>
            ))}
            
            <button
              id="mobile-nav-booking"
              onClick={() => {
                onNavigate('booking');
                setIsOpen(false);
              }}
              className="flex items-center justify-center gap-2 rounded-xl bg-amber-800 py-3 text-sm font-semibold text-white shadow-md hover:bg-amber-900 active:scale-95"
            >
              <CalendarRange className="h-4 w-4" />
              Reserve Stay
            </button>

            <div className="border-t border-stone-100 pt-3 flex items-center justify-between">
              {isAdminLoggedIn ? (
                <>
                  <button
                    id="mobile-nav-admin"
                    onClick={() => {
                      onNavigate('admin');
                      setIsOpen(false);
                    }}
                    className="flex items-center gap-1.5 font-bold text-sm text-emerald-800"
                  >
                    <ShieldAlert className="h-4 w-4" />
                    Admin Panel
                  </button>
                  <button
                    id="mobile-nav-logout"
                    onClick={() => {
                      onLogoutAdmin();
                      setIsOpen(false);
                    }}
                    className="text-stone-500 hover:text-red-600 text-sm font-medium"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <button
                  id="mobile-nav-admin-login"
                  onClick={() => {
                    onNavigate('admin');
                    setIsOpen(false);
                  }}
                  className="text-xs text-stone-400 font-semibold"
                >
                  Admin Hosts Portal
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
