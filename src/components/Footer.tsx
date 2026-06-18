/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Compass, Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';

interface FooterProps {
  onNavigate: (view: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    // Simulated newsletter registration
    console.log(`Newsletter Subscription Request: ${email}`);
    setSuccess(true);
    setEmail('');
    setTimeout(() => setSuccess(false), 5000);
  };

  return (
    <footer id="app-footer" className="bg-stone-900 text-stone-300 border-t border-stone-800">
      
      {/* Upper Footer section */}
      <div className="mx-auto max-w-7xl px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-12">
        
        {/* Brand & Introduction */}
        <div id="footer-col-about" className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-700 text-stone-100">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="font-display text-lg font-bold tracking-tight text-white block">Bella Vista</span>
              <span className="text-[9px] uppercase tracking-widest text-amber-500 font-mono block -mt-1">Retreat</span>
            </div>
          </div>
          <p className="text-sm text-stone-400 leading-relaxed font-light">
            A sanctuary nestled in the misty pines of Peak District. Designed for travelers seeking comfort, natural splendor, and absolute peace.
          </p>
        </div>

        {/* Quick Navigate Links */}
        <div id="footer-col-nav" className="space-y-4">
          <h3 className="font-display text-sm font-semibold text-white tracking-wider uppercase">Explore Stay</h3>
          <ul className="space-y-2 text-sm text-stone-400">
            <li>
              <button onClick={() => onNavigate('home')} className="hover:text-amber-400 transition-colors cursor-pointer">
                Home Overview
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('rooms')} className="hover:text-amber-400 transition-colors cursor-pointer w-full text-left">
                Suites & Cottages
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('gallery')} className="hover:text-amber-400 transition-colors cursor-pointer">
                Photo Gallery
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('about')} className="hover:text-amber-400 transition-colors cursor-pointer">
                Our Story & Ethics
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('reviews')} className="hover:text-amber-400 transition-colors cursor-pointer">
                Guest Journal
              </button>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div id="footer-col-contact" className="space-y-4">
          <h3 className="font-display text-sm font-semibold text-white tracking-wider uppercase">Direct Contact</h3>
          <ul className="space-y-3 text-sm text-stone-400">
            <li className="flex items-center gap-3">
              <MapPin className="h-4.5 w-4.5 text-amber-600 shrink-0" />
              <span>128 Alpine Meadows Lane, Peak District</span>
            </li>
            <li className="flex items-center gap-3">
              <Phone className="h-4.5 w-4.5 text-amber-600 shrink-0" />
              <span>+1 (555) 234-5678</span>
            </li>
            <li className="flex items-center gap-3">
              <Mail className="h-4.5 w-4.5 text-amber-600 shrink-0" />
              <span>welcome@bellavistaretreat.com</span>
            </li>
          </ul>
        </div>

        {/* Newsletter subscription */}
        <div id="footer-col-subscribe" className="space-y-4">
          <h3 className="font-display text-sm font-semibold text-white tracking-wider uppercase">The Dispatch</h3>
          <p className="text-sm text-stone-400 font-light leading-relaxed">
            Subscribe once for seasonal mountain recipes, updates on wild mushrooms treks, and exclusive booking discount codes.
          </p>

          <form onSubmit={handleSubscribe} className="space-y-2">
            <div className="relative flex items-center">
              <input
                id="newsletter-email-input"
                type="email"
                placeholder="Enter your email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-stone-800 border border-stone-700/80 px-4 py-3 pr-12 text-sm text-white placeholder-stone-500 focus:border-amber-600 focus:outline-none focus:ring-1 focus:ring-amber-600"
              />
              <button
                id="newsletter-submit-btn"
                type="submit"
                className="absolute right-2 rounded-lg bg-amber-700 p-2 text-white hover:bg-amber-800 transition-all cursor-pointer"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            
            {success && (
              <p id="newsletter-success-msg" className="flex items-center gap-1.5 text-xs text-emerald-500 font-medium">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Thank you! You have subscribed.
              </p>
            )}
          </form>
        </div>

      </div>

      {/* Sub Footer */}
      <div id="sub-footer" className="border-t border-stone-800 py-8 bg-stone-950 px-6">
        <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-stone-500 font-light">
          <p>© 2026 Bella Vista Retreat. All rights reserved.</p>
          <div className="flex gap-6">
            <button onClick={() => onNavigate('admin')} className="hover:text-stone-300 transition-colors">Owner Console</button>
            <a href="#" className="hover:text-stone-300 transition-colors">Privacy Charter</a>
            <a href="#" className="hover:text-stone-300 transition-colors">Terms of Stay</a>
          </div>
        </div>
      </div>

    </footer>
  );
}
