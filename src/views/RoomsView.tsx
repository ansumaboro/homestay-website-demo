/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Room } from '../types';
import { Users, Expand, Eye, Flame, Check, ArrowRight, ChevronLeft, ChevronRight, Maximize2, X, Sparkles, CalendarDays } from 'lucide-react';

interface RoomsViewProps {
  rooms: Room[];
  selectedRoomId?: string;
  onNavigate: (view: string, data?: any) => void;
}

export default function RoomsView({ rooms, selectedRoomId, onNavigate }: RoomsViewProps) {
  const [activeRoomId, setActiveRoomId] = useState<string>(selectedRoomId || "");
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Fallback to first room if none selected
  useEffect(() => {
    if (selectedRoomId) {
      setActiveRoomId(selectedRoomId);
      setActiveImageIndex(0);
    } else if (rooms.length > 0 && !activeRoomId) {
      setActiveRoomId(rooms[0].id);
      setActiveImageIndex(0);
    }
  }, [selectedRoomId, rooms]);

  const activeRoom = rooms.find(r => r.id === activeRoomId) || rooms[0];

  if (!activeRoom) {
    return (
      <div className="mx-auto max-w-7xl px-6 py-20 text-center text-stone-500 font-light">
        Loading premium homestay structures...
      </div>
    );
  }

  // Active slider indices logic
  const handleNextPhoto = () => {
    setActiveImageIndex((prev) => (prev + 1) % activeRoom.images.length);
  };

  const handlePrevPhoto = () => {
    setActiveImageIndex((prev) => (prev - 1 + activeRoom.images.length) % activeRoom.images.length);
  };

  return (
    <div id="rooms-view-container" className="mx-auto max-w-7xl px-6 py-12 animate-in fade-in duration-300">
      
      {/* Page Title Header */}
      <div className="border-b border-stone-200/80 pb-8 mb-10 text-center md:text-left">
        <span className="font-mono text-xs uppercase tracking-widest text-amber-800 font-bold block">Accommodations Matrix</span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 mt-1">Our Premium Co-located Suites</h1>
        <p className="text-stone-500 text-sm font-light mt-1 max-w-2xl">
          Bella Vista holds three customized personal suites. Each is detached or spaced to provide absolute silence, clean forest drafts, and spectacular ridge sunrises.
        </p>
      </div>

      {/* 1. ROOMS SELECTOR CHIPS */}
      <div id="rooms-selector-bar" className="flex flex-wrap gap-4 mb-10">
        {rooms.map((r) => (
          <button
            id={`selectors-btn-${r.id}`}
            key={r.id}
            onClick={() => {
              setActiveRoomId(r.id);
              setActiveImageIndex(0);
            }}
            className={`rounded-xl px-5 py-3.5 text-xs font-bold tracking-wide transition-all text-left flex items-center justify-between gap-6 border cursor-pointer ${
              activeRoomId === r.id
                ? 'bg-amber-900 border-amber-950 text-white shadow-md shadow-amber-950/15'
                : 'bg-white border-stone-200 text-stone-700 hover:border-amber-800 hover:text-amber-800'
            }`}
          >
            <div>
              <span className="font-display font-bold block text-sm">{r.title}</span>
              <span className={`text-[10px] font-mono capitalize tracking-tight leading-tight block ${activeRoomId === r.id ? 'text-amber-200' : 'text-stone-400'}`}>
                From ${r.price} per night
              </span>
            </div>
            <ArrowRight className={`h-4 w-4 shrink-0 transition-transform ${activeRoomId === r.id ? 'translate-x-1 text-amber-300' : 'text-stone-300'}`} />
          </button>
        ))}
      </div>

      {/* 2. SPECIFIC SELECTED ROOM DEEP INSIGHTS PANEL */}
      <div id="focused-room-details-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Left Column: Image Slider Galery */}
        <div id="room-gallery-column" className="lg:col-span-7 space-y-4">
          
          {/* Main Visual Frame */}
          <div className="relative h-[360px] sm:h-[450px] rounded-2xl bg-stone-100 overflow-hidden shadow-md group">
            
            <img
              src={activeRoom.images[activeImageIndex]}
              alt={`${activeRoom.title} slide`}
              className="h-full w-full object-cover select-none transition-all"
            />

            {/* Slider shade layout */}
            <div className="absolute inset-0 bg-gradient-to-t from-stone-900/40 via-transparent to-transparent pointer-events-none" />

            {/* Previous Navigation */}
            {activeRoom.images.length > 1 && (
              <button
                id="btn-photo-slider-prev"
                onClick={handlePrevPhoto}
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-xl bg-white/80 p-2.5 text-stone-800 backdrop-blur-sm shadow hover:bg-white active:scale-90 transition-all cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            {/* Next Navigation */}
            {activeRoom.images.length > 1 && (
              <button
                id="btn-photo-slider-next"
                onClick={handleNextPhoto}
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-xl bg-white/80 p-2.5 text-stone-800 backdrop-blur-sm shadow hover:bg-white active:scale-90 transition-all cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}

            {/* Maximizer Zoom trigger */}
            <button
              id="btn-photo-zoom"
              onClick={() => setLightboxOpen(true)}
              className="absolute bottom-4 right-4 rounded-xl bg-stone-900/80 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm flex items-center gap-1.5 hover:bg-stone-900 transition-colors shadow-lg cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Maximize View
            </button>

            {/* Slide Index Counter */}
            <div className="absolute bottom-4 left-4 rounded-lg bg-stone-900/60 px-2.5 py-1 text-[10px] text-stone-100 font-mono">
              {activeImageIndex + 1} / {activeRoom.images.length}
            </div>

          </div>

          {/* Gallery Thumbnails List */}
          {activeRoom.images.length > 1 && (
            <div id="room-gallery-thumbnails" className="flex gap-3 overflow-x-auto pb-1">
              {activeRoom.images.map((img, idx) => (
                <button
                  id={`thumbnail-${idx}`}
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative h-20 w-32 shrink-0 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                    activeImageIndex === idx ? 'border-amber-805 ring-2 ring-amber-800/10' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`thumbnail ${idx}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}

        </div>

        {/* Right Column: Descriptions, Price Breakdowns, Blocks Check */}
        <div id="room-descriptions-column" className="lg:col-span-5 space-y-8 bg-stone-50 border border-stone-200/50 p-6 sm:p-8 rounded-2xl shadow-sm">
          
          <div className="space-y-3">
            <span className="font-mono text-[10px] uppercase font-bold text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full inline-block">
              ⭐ Secluded Premium Retreat
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900 tracking-tight leading-tight">
              {activeRoom.title}
            </h2>
            
            <div className="flex items-center gap-4 text-xs text-stone-500 font-medium pt-1">
              <span className="flex items-center gap-1.5"><Users className="h-3.5 w-3.5 text-amber-700" /> Max {activeRoom.capacity} Guests</span>
              <span>•</span>
              <span className="flex items-center gap-1.5"><Expand className="h-3.5 w-3.5 text-amber-700" />  {activeRoom.size} Private Space</span>
              <span>•</span>
              <span className="flex items-center gap-1.5"><Eye className="h-3.5 w-3.5 text-amber-700" /> {activeRoom.view}</span>
            </div>
          </div>

          {/* Pricing Box */}
          <div className="bg-white rounded-xl p-4 border border-stone-200/80 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-stone-400 font-mono block uppercase">Base pricing tier</span>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-display font-extrabold text-stone-900">${activeRoom.price}</span>
                <span className="text-xs text-stone-500 font-light font-mono">/ night</span>
              </div>
            </div>
            
            <div className="text-right">
              <span className="text-[10px] text-stone-400 font-mono block uppercase">Security deposit</span>
              <span className="text-xs font-semibold text-stone-700 block mt-1">$0 • Fully WAIVED</span>
            </div>
          </div>

          {/* Main paragraphs */}
          <p className="text-stone-600 text-sm leading-relaxed font-light">
            {activeRoom.description}
          </p>

          {/* Amenities checklist */}
          <div className="space-y-3.5 pt-4 border-t border-stone-200">
            <h3 className="font-display text-sm font-bold text-stone-900 tracking-wider uppercase">Provided Facilities</h3>
            <div className="grid grid-cols-2 gap-3">
              {activeRoom.amenities.map((amenity, idx) => (
                <div key={idx} className="flex items-center gap-2 text-xs text-stone-600 font-light">
                  <div className="flex h-4 w-4 items-center justify-center rounded bg-amber-100 text-amber-800">
                    <Check className="h-3 w-3" />
                  </div>
                  <span>{amenity}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Booking launcher block */}
          <div className="pt-6 border-t border-stone-250/60">
            <button
              id={`roomsview-booking-launcher-${activeRoom.id}`}
              onClick={() => onNavigate('booking', { roomId: activeRoom.id })}
              className="w-full rounded-xl bg-amber-800 py-4 text-center text-sm font-semibold text-white hover:bg-amber-900 shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <CalendarDays className="h-4.5 w-4.5" />
              Request Booking For This Suite
            </button>
            <p className="text-[10px] text-stone-400 text-center font-mono mt-3 uppercase leading-tight">
              ⚡ Safe pending reservation • approved by owner within 1 hour
            </p>
          </div>

        </div>

      </div>

      {/* 3. LIGHTBOX PREVIEW MODAL */}
      {lightboxOpen && (
        <div 
          id="gallery-zoom-lightbox"
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/95 p-6 animate-in fade-in duration-200"
          onClick={() => setLightboxOpen(false)}
        >
          {/* Close button */}
          <button
            id="btn-lightbox-close"
            onClick={() => setLightboxOpen(false)}
            className="absolute top-6 right-6 rounded-full bg-stone-800/80 p-2.5 text-stone-300 hover:text-white backdrop-blur-sm transition-colors cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>

          {/* Prev Photo inside Lightbox */}
          {activeRoom.images.length > 1 && (
            <button
              id="lightbox-btn-prev"
              onClick={(e) => {
                e.stopPropagation();
                handlePrevPhoto();
              }}
              className="absolute left-6 rounded-full bg-stone-800/80 p-3 text-stone-200 hover:text-white backdrop-blur-sm cursor-pointer"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          {/* Main zoom image */}
          <div 
            className="relative max-h-[80vh] max-w-[90vw] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeRoom.images[activeImageIndex]}
              alt={`${activeRoom.title} deep view`}
              className="mx-auto rounded-xl object-contain max-h-[80vh]"
            />
            <div className="mt-3 text-center text-xs text-stone-300 font-mono tracking-wide">
              {activeRoom.title} — Detail Profile ({activeImageIndex + 1} / {activeRoom.images.length})
            </div>
          </div>

          {/* Next Photo inside Lightbox */}
          {activeRoom.images.length > 1 && (
            <button
              id="lightbox-btn-next"
              onClick={(e) => {
                e.stopPropagation();
                handleNextPhoto();
              }}
              className="absolute right-6 rounded-full bg-stone-800/80 p-3 text-stone-200 hover:text-white backdrop-blur-sm cursor-pointer"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}

        </div>
      )}

    </div>
  );
}
