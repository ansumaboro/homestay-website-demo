/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Phone, Mail, MapPin, Send, CheckCircle2, MessageSquare, Facebook, Instagram, Youtube, PhoneCall } from 'lucide-react';

export default function ContactView() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    setTimeout(() => {
      console.log("Contact Message placed:", { name, email, subject, message });
      setLoading(false);
      setSuccess(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
      setTimeout(() => setSuccess(false), 6000);
    }, 950);
  };

  return (
    <div id="contact-view-container" className="mx-auto max-w-7xl px-6 py-12 animate-in fade-in duration-300">
      
      {/* 1. TITLE BLOCK */}
      <div className="border-b border-stone-200/80 pb-8 mb-12 text-center md:text-left">
        <span className="font-mono text-xs uppercase tracking-widest text-amber-800 font-bold block">Guest Relations desk</span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 mt-1">Direct Connection Channels</h1>
        <p className="text-stone-500 text-sm font-light mt-1 max-w-2xl">
          Get in touch with on-duty hosts. If you have questions about specific trail conditions, private transport pickups, or unique wedding stays, drop us a line below!
        </p>
      </div>

      {/* 2. DUAL LAYOUT PANEL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Contact details list column */}
        <div id="contact-details-col" className="lg:col-span-5 space-y-8">
          
          <div className="bg-stone-50 rounded-2xl border border-stone-200/50 p-6 sm:p-8 space-y-6">
            <h2 className="font-display text-lg font-bold text-stone-900 border-b border-stone-200/50 pb-3 flex items-center gap-2">
              <PhoneCall className="h-4.5 w-4.5 text-amber-800" />
              Direct Contacts Matrix
            </h2>

            <div className="space-y-5">
              <div className="flex gap-4 items-start">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 font-mono block uppercase">Direct Landline Phone</span>
                  <a href="tel:+15552345678" className="text-stone-800 hover:text-amber-800 transition-colors font-medium text-sm block mt-1">
                    +1 (555) 234-5678
                  </a>
                  <span className="text-[10px] text-stone-500 block font-light">Available between 8:00 AM & 9:00 PM EST</span>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 font-mono block uppercase">Host Inboxes</span>
                  <a href="mailto:welcome@bellavistaretreat.com" className="text-stone-800 hover:text-amber-800 transition-colors font-medium text-sm block mt-1">
                    welcome@bellavistaretreat.com
                  </a>
                  <span className="text-[10px] text-stone-500 block font-light">Average response timescale: 45 minutes</span>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <span className="text-[10px] text-stone-400 font-mono block uppercase">Geographic coordinates</span>
                  <span className="text-stone-850 font-medium text-sm block mt-1 leading-tight">
                    128 Alpine Meadows Lane, Peak District
                  </span>
                  <span className="text-[10px] text-stone-500 block font-light">Located 25 minutes Drive past Eastern Mountain Gate</span>
                </div>
              </div>
            </div>

            {/* Social media connections */}
            <div className="pt-6 border-t border-stone-200">
              <span className="text-[10px] text-stone-400 font-mono uppercase block mb-3">Host Social Communities</span>
              <div className="flex items-center gap-4">
                <a href="#" className="h-9 w-9 rounded-xl bg-stone-250/20 hover:bg-amber-100/50 hover:text-amber-850 flex items-center justify-center text-stone-500 transition-colors">
                  <Facebook className="h-4.5 w-4.5" />
                </a>
                <a href="#" className="h-9 w-9 rounded-xl bg-stone-250/20 hover:bg-amber-100/50 hover:text-amber-850 flex items-center justify-center text-stone-500 transition-colors">
                  <Instagram className="h-4.5 w-4.5" />
                </a>
                <a href="#" className="h-9 w-9 rounded-xl bg-stone-250/20 hover:bg-amber-100/50 hover:text-amber-850 flex items-center justify-center text-stone-500 transition-colors">
                  <Youtube className="h-4.5 w-4.5" />
                </a>
              </div>
            </div>

          </div>

          {/* Styled Mountain Map Placeholder with route checklist */}
          <div className="bg-stone-50 border border-stone-200/50 p-6 rounded-2xl space-y-4">
            <h4 className="font-display text-sm font-bold text-stone-900 uppercase tracking-wide">Valley Gate Directions</h4>
            <div className="rounded-xl overflow-hidden h-40 bg-stone-200 border border-stone-300 relative flex items-center justify-center p-4">
              <div className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 filter grayscale" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?auto=format&fit=crop&w=400&q=80')" }} />
              <div className="absolute inset-0 bg-stone-900/10" />
              <div className="relative text-center z-10 space-y-1.5">
                <span className="font-mono text-[9px] uppercase tracking-widest text-amber-900 bg-amber-100 px-2 py-0.5 rounded-md font-bold">128 Alpine Lane</span>
                <span className="text-xs text-stone-900 font-semibold block uppercase">Peak District National Park</span>
                <span className="text-[10px] text-stone-500 block">4.9★ Sanctuary Base Camp</span>
              </div>
            </div>
            
            <ul className="text-xs space-y-1.5 leading-relaxed font-light text-stone-600">
              <li className="flex gap-2">🌲 <span>Enter peak district via Eastern Mountain Gate.</span></li>
              <li className="flex gap-2">🚗 <span>Drive 12km following conifer signboards.</span></li>
              <li className="flex gap-2">🅿️ <span>Arrive on carport 128 left gate slot.</span></li>
            </ul>
          </div>

        </div>

        {/* Feedback form column */}
        <div id="contact-form-col" className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-stone-200/80 p-6 sm:p-8 space-y-5 shadow-sm">
            <h2 className="font-display text-xl font-bold text-stone-900 border-b border-stone-100 pb-3 flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-amber-700" />
              General Inquiries Dispatch
            </h2>

            {success && (
              <div id="contact-success" className="rounded-xl bg-emerald-50 border border-emerald-250 p-4 text-emerald-800 text-xs font-medium flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 shrink-0" />
                Thank you! Your inquiry message has been successfully transmitted. Our host on duty will reply back within 45 minutes.
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wide">Your Full Name</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Gillian Vance"
                  className="w-full rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-xs text-stone-800 focus:bg-white focus:border-amber-800 focus:outline-none"
                />
              </div>

              {/* Email */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wide">Your Email Inbox</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="gillian@vancetravels.com"
                  className="w-full rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-xs text-stone-800 focus:bg-white focus:border-amber-800 focus:outline-none"
                />
              </div>
            </div>

            {/* Subject */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wide">Subject Header</label>
              <input
                id="contact-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Booking adjustments, custom wedding stay request, allergy queries"
                className="w-full rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-xs text-stone-800 focus:bg-white focus:border-amber-800 focus:outline-none"
              />
            </div>

            {/* Message */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wide">Inquiry Message</label>
              <textarea
                id="contact-message"
                required
                rows={5}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your question detailing dates and stay requests..."
                className="w-full rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-xs text-stone-800 focus:bg-white focus:border-amber-800 focus:outline-none resize-none font-light"
              />
            </div>

            {/* Submit */}
            <button
              id="btn-contact-submit"
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-amber-800 py-3.5 text-center text-xs font-bold text-white hover:bg-amber-900 shadow-md flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer disabled:bg-stone-200"
            >
              <Send className="h-4 w-4" />
              {loading ? "Sending..." : "Dispatch Message"}
            </button>

          </form>
        </div>

      </div>

    </div>
  );
}
