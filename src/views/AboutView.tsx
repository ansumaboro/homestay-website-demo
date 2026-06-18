/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Compass, ShieldCheck, Heart, Leaf, Quote } from 'lucide-react';

export default function AboutView() {
  const ethics = [
    {
      icon: <Leaf className="h-6 w-6 text-amber-800" />,
      title: "Environmental Preservation First",
      desc: "Our cleaning soaps, bathroom washes, and garden composts are certified 100% biodegradable and sourced from local chemical-free flower processors."
    },
    {
      icon: <Heart className="h-6 w-6 text-amber-800" />,
      title: "Sustain regional Craftsmen",
      desc: "Every single mahogany chair, cedar beam, and slate rock tiling in the homestay was hand-chiselled and structured by local Peak District generational woodcarvers."
    },
    {
      icon: <ShieldCheck className="h-6 w-6 text-amber-800" />,
      title: "Trust, Safety & Wellness",
      desc: "We promote slow travel. Gated property boundaries, filtered pure natural spring waters, and chemical-free linen dry clean loops help align physical rhythms."
    }
  ];

  return (
    <div id="about-view-container" className="animate-in fade-in duration-300">
      
      {/* 1. NARRATIVE BANNER */}
      <section className="relative h-[300px] w-full flex items-center justify-center bg-stone-900 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1400&q=80"
            alt="Misty pines tall hiking trails surrounding mountains"
            className="w-full h-full object-cover opacity-40"
          />
          <div className="absolute inset-0 bg-stone-950/60" />
        </div>
        <div className="relative text-center space-y-2.5 px-6">
          <span className="font-mono text-xs uppercase tracking-widest text-amber-400 font-bold block">Mountain Heritage</span>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white">Our Story & Ethics</h1>
          <p className="text-stone-300 text-sm font-light max-w-lg mx-auto leading-relaxed">
            Discover the hand-built conifer stone sanctuary structured over generations.
          </p>
        </div>
      </section>

      {/* 2. HISTORY / STORY CONTENT */}
      <section className="mx-auto max-w-7xl px-6 py-20 grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
        
        <div className="space-y-6">
          <span className="font-mono text-xs uppercase tracking-normal text-amber-800 font-bold block">The Dream & Soil</span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight leading-tight">
            Built Beams of Cedar By Mr. David & Mrs. Sophia
          </h2>
          
          <p className="text-stone-600 text-sm leading-relaxed font-light">
            Bella Vista was founded in 2011 when David and Sophia, passionate mountain botanists, acquired a bare ridge facing Peak District. Intrigued by the whispering density of native cedar conifer pine forests, they took three full seasons to hand-erect a traditional mountain villa using slate stone slabs and recycled cabin wood beams without using any toxic synthetics.
          </p>

          <p className="text-stone-600 text-sm leading-relaxed font-light">
            "We envisioned more than just listing beds for travelers. We wanted to build a quiet structural sanctuary where travelers can unburden themselves from notification clocks. Here, we live with wild squirrels, stargaze under starry night skylights, and brew chamomile tea plucked directly from the greenhouse."
          </p>

          <div className="border-l-4 border-amber-800 pl-6 py-1 italic text-stone-500 font-light text-sm relative">
            <Quote className="h-8 w-8 text-amber-100 absolute -top-5 -left-2 z-0 scale-125" />
            <span className="relative z-10- block">
              "We built Bella Vista beam-by-beam, rock-by-rock. Our reward is hearing guests deep-breathe Alpine meadows drafts as they wake up."
            </span>
          </div>
        </div>

        {/* Right side founders photos */}
        <div id="founders-photo-card" className="relative">
          <div className="relative h-[420px] rounded-2xl overflow-hidden bg-stone-200 shadow-xl border border-stone-150">
            <img
              src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1200&q=80"
              alt="Homestay Hearth fireside rustic wood work details"
              className="w-full h-full object-cover"
            />
          </div>
          
          {/* Overlapping small badge stat card */}
          <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl border border-stone-200/80 p-5 shadow-lg flex items-center gap-4 max-w-xs">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-55 text-amber-900">
              <Compass className="h-6 w-6" />
            </div>
            <div>
              <strong className="text-base text-stone-900 font-extrabold font-mono block">15+ Years</strong>
              <span className="text-[10px] text-stone-500 block">Cultivating Mountain Botany & Sustainable Hospitality</span>
            </div>
          </div>
        </div>

      </section>

      {/* 3. CORE PHILOSOPHY & VALUES SECTION */}
      <section className="bg-stone-50 py-20 border-y border-stone-200/50 px-6">
        <div className="mx-auto max-w-7xl">
          
          <div className="text-center max-w-xl mx-auto space-y-3 mb-16">
            <span className="font-mono text-xs uppercase tracking-widest text-amber-800 font-bold block">Hospitality Ethics</span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900">What Drives Our Daily Chore?</h2>
            <p className="text-stone-500 text-sm font-light">
              We pledge strict adherence to slow-tourism conventions that benefit both travelers and our surrounding peak District biosphere.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {ethics.map((eth, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-stone-200/60 p-6 space-y-4 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50">
                  {eth.icon}
                </div>
                <h3 className="font-display text-base font-bold text-stone-900">{eth.title}</h3>
                <p className="text-stone-500 text-xs leading-relaxed font-light">{eth.desc}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 4. ENVIRONMENT IMAGES GRID */}
      <section className="mx-auto max-w-7xl px-6 py-20 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        
        <div id="env-photos-cluster" className="grid grid-cols-2 gap-4">
          <img
            src="https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80"
            alt="Beautiful garden walkways"
            className="rounded-2xl h-56 w-full object-cover shadow-sm"
          />
          <img
            src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80"
            alt="Beautiful design porch terrace view"
            className="rounded-2xl h-56 w-full object-cover shadow-sm mt-6"
          />
        </div>

        <div className="space-y-6">
          <span className="font-mono text-xs uppercase tracking-normal text-amber-800 font-bold block">The Biosphere</span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight leading-tight">
            Completely Zero Plastic & Clean Spring Water Purées
          </h2>
          <p className="text-stone-600 text-sm leading-relaxed font-light">
            We operate on a zero single-use plastic model. We provide complimentary custom copper water decanters, fresh spring water purées gathered daily, and compost organic bins in all rooms. 
          </p>
          <p className="text-stone-600 text-sm leading-relaxed font-light">
            We welcome you to participate in active daily mountain checks: count pinecone cycles, look out for rare local bluebirds, or study native conifer orchids under David's magnifying glasses.
          </p>
        </div>

      </section>

    </div>
  );
}
