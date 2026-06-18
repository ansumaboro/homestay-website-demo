/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { MessageCircle } from 'lucide-react';

export default function WhatsAppButton() {
  const handleWhatsAppRedirect = () => {
    // Generate WhatsApp direct messaging link
    const phoneNumber = "15552345678"; // seeded phone number
    const message = encodeURIComponent("Helo! I am browsing the Bella Vista Retreat Homestay website and would love to check availability or ask a reservation question.");
    const url = `https://wa.me/${phoneNumber}?text=${message}`;
    window.open(url, '_blank', 'noreferrer,noopener');
  };

  return (
    <div id="whatsapp-root" className="fixed bottom-6 left-6 z-50">
      <button
        id="btn-whatsapp-floating"
        onClick={handleWhatsAppRedirect}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600 text-white shadow-xl shadow-emerald-900/20 hover:bg-emerald-700 transition-all hover:scale-105 active:scale-95 border border-emerald-500/50 cursor-pointer group"
        title="Direct Chat WhatsApp"
      >
        <span className="sr-only">WhatsApp Chat</span>
        <MessageCircle className="h-6 w-6" />
        
        {/* Hover label description */}
        <span className="absolute left-16 scale-0 bg-stone-900 text-white rounded-lg px-3 py-1.5 text-xs font-medium group-hover:scale-100 transition-all origin-left whitespace-nowrap shadow-md border border-stone-850">
          Chat on WhatsApp
        </span>
      </button>
    </div>
  );
}
