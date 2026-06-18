/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GalleryImage } from '../types';
import { Image, Maximize2, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface GalleryViewProps {
  gallery: GalleryImage[];
}

type CategoryType = 'all' | 'rooms' | 'exterior' | 'interior' | 'garden' | 'attractions';

export default function GalleryView({ gallery }: GalleryViewProps) {
  const [filter, setFilter] = useState<CategoryType>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const categories: { id: CategoryType; label: string }[] = [
    { id: 'all', label: 'All Artifacts' },
    { id: 'rooms', label: 'Suites & Cottages' },
    { id: 'exterior', label: 'Exterior Chalet' },
    { id: 'interior', label: 'Fireside Interior' },
    { id: 'garden', label: 'Botanical Paths' },
    { id: 'attractions', label: 'Near Lakes & Trails' }
  ];

  // Filter gallery images
  const filteredImages = gallery.filter((img) => {
    if (filter === 'all') return true;
    return img.category === filter;
  });

  const handleNextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex + 1) % filteredImages.length);
  };

  const handlePrevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (lightboxIndex === null) return;
    setLightboxIndex((lightboxIndex - 1 + filteredImages.length) % filteredImages.length);
  };

  return (
    <div id="gallery-view-container" className="mx-auto max-w-7xl px-6 py-12 animate-in fade-in duration-300">
      
      {/* Page Title */}
      <div className="border-b border-stone-200/80 pb-8 mb-10 text-center md:text-left">
        <span className="font-mono text-xs uppercase tracking-widest text-amber-800 font-bold block">Visual Chronicles</span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 mt-1">Stunning Real-Life Sceneries</h1>
        <p className="text-stone-500 text-sm font-light mt-1 max-w-2xl">
          Wander through the visual spaces of Bella Vista. Browse custom-built slate terraces, the central fireside shared lounge, wild orchids pathway, and our starry skylight attic loft.
        </p>
      </div>

      {/* category chips filters */}
      <div id="gallery-filters" className="flex flex-wrap justify-center md:justify-start gap-2.5 mb-10">
        {categories.map((c) => (
          <button
            id={`filter-chip-${c.id}`}
            key={c.id}
            onClick={() => setFilter(c.id)}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
              filter === c.id
                ? 'bg-amber-800 text-white shadow-md shadow-amber-950/15'
                : 'bg-white border border-stone-200 text-stone-600 hover:border-amber-800 hover:text-amber-800'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Masonry-like dynamic Columns Grid */}
      {filteredImages.length === 0 ? (
        <div id="gallery-empty-state" className="text-center py-24 space-y-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-stone-100 mx-auto text-stone-400">
            <Image className="h-6 w-6" />
          </div>
          <p className="text-stone-500 text-sm font-light">
            No sceneries uploaded under this category yet. Stay tuned!
          </p>
        </div>
      ) : (
        <div id="masonry-bento-grid" className="columns-1 sm:columns-2 md:columns-3 gap-6 space-y-6">
          {filteredImages.map((img, idx) => (
            <div
              id={`gallery-card-${img.id}`}
              key={img.id}
              onClick={() => setLightboxIndex(idx)}
              className="break-inside-avoid relative rounded-2xl overflow-hidden bg-stone-150 border border-stone-200/50 shadow-sm group cursor-zoom-in transition-all hover:shadow-xl hover:-translate-y-0.5 duration-350"
            >
              <img
                src={img.image}
                alt={img.title}
                loading="lazy"
                className="w-full h-auto object-cover max-h-[480px] transition-transform duration-500 group-hover:scale-102"
              />

              {/* Hover card overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-900/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-5">
                <div className="space-y-1 text-white">
                  <span className="font-mono text-[9px] uppercase tracking-wider text-amber-300 bg-amber-950/40 px-2 py-0.5 rounded-md border border-amber-850">
                    {img.category}
                  </span>
                  <h3 className="text-sm font-bold tracking-tight mt-1">{img.title}</h3>
                </div>
                <div className="absolute top-4 right-4 rounded-xl bg-white/20 p-2 text-white backdrop-blur-sm shadow opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="h-4 w-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LIGHTBOX FOR ZOOM IMAGES */}
      {lightboxIndex !== null && filteredImages[lightboxIndex] && (
        <div 
          id="gallery-zoom-lightbox"
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/95 p-6 animate-in fade-in duration-200"
          onClick={() => setLightboxIndex(null)}
        >
          {/* Close trigger */}
          <button
            id="lightbox-close"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-6 right-6 rounded-full bg-stone-850/80 p-2.5 text-stone-300 hover:text-white backdrop-blur-sm transition-colors cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>

          {/* Prev photo inside Lightbox */}
          {filteredImages.length > 1 && (
            <button
              id="lightbox-prev"
              onClick={handlePrevPhoto}
              className="absolute left-6 rounded-full bg-stone-850/80 p-3 text-stone-200 hover:text-white backdrop-blur-sm cursor-pointer"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          {/* Zoom picture details */}
          <div 
            className="relative max-h-[80vh] max-w-[90vw] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={filteredImages[lightboxIndex].image}
              alt={filteredImages[lightboxIndex].title}
              className="mx-auto rounded-xl object-contain max-h-[80vh]"
            />
            <div className="mt-3 text-center text-stone-300 text-xs font-mono tracking-wide flex flex-col gap-1 items-center justify-center">
              <span className="font-semibold text-white text-sm">{filteredImages[lightboxIndex].title}</span>
              <span className="opacity-75 uppercase text-[10px] tracking-widest text-amber-400">Category: {filteredImages[lightboxIndex].category}</span>
            </div>
          </div>

          {/* Next photo inside Lightbox */}
          {filteredImages.length > 1 && (
            <button
              id="lightbox-next"
              onClick={handleNextPhoto}
              className="absolute right-6 rounded-full bg-stone-850/80 p-3 text-stone-200 hover:text-white backdrop-blur-sm cursor-pointer"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}

        </div>
      )}

    </div>
  );
}
