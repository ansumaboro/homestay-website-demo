/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Room, Review } from '../types';
import { Camera, Calendar, MapPin, Users, Flame, Soup, Shield, ArrowRight, Star, ChevronLeft, ChevronRight, HelpCircle } from 'lucide-react';
import WeatherWidget from '../components/WeatherWidget';

interface HomeViewProps {
  rooms: Room[];
  reviews: Review[];
  onNavigate: (view: string, data?: any) => void;
}

export default function HomeView({ rooms, reviews, onNavigate }: HomeViewProps) {
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Quick book helper variables
  const [quickCheckIn, setQuickCheckIn] = useState('');
  const [quickCheckOut, setQuickCheckOut] = useState('');
  const [quickRoom, setQuickRoom] = useState('');
  const [quickGuests, setQuickGuests] = useState('2');

  const faqs = [
    {
      q: "Where is Bella Vista Retreat located and how do we reach there?",
      a: "We are nestled on Peak District, at 128 Alpine Meadows Lane. It is a scenic 25-minute alpine drive winding from the main city terminal. The roads are fully paved and easily navigated by standard 2WD vehicles. Free private carports are provided for all guests."
    },
    {
      q: "What is your check-in and check-out schedule?",
      a: "Our check-in operates between 3:00 PM and 8:00 PM to ensure we can greet you with fresh lavender tea and help settle luggage. Check-out is by 11:00 AM, allowing us to prepare our tailored suites for subsequent travelers."
    },
    {
      q: "Are pets allowed in the suites?",
      a: "Yes! Well-trained clean pets are warmly welcomed exclusively in the 'Lush Garden Sanctuary Cottage' given its direct access to fenced lawns. We charge an additional $20 hygiene fee per stay. Please mention your pet details in Special Requests when placing your booking!"
    },
    {
      q: "Is there raw product kitchen access for cooking meals?",
      a: "The 'Lush Garden Sanctuary Cottage' has its own private, fully-equipped kitchen workspace. Guests staying in the Forest Suite or Attic Loft have full accessibility to our gorgeous outdoor woodfire stone oven and our central fireside tea-bar."
    }
  ];

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onNavigate('booking', {
      checkIn: quickCheckIn,
      checkOut: quickCheckOut,
      roomId: quickRoom,
      guests: Number(quickGuests)
    });
  };

  const handleNextTestimonial = () => {
    if (reviews.length === 0) return;
    setActiveTestimonial((prev) => (prev + 1) % reviews.length);
  };

  const handlePrevTestimonial = () => {
    if (reviews.length === 0) return;
    setActiveTestimonial((prev) => (prev - 1 + reviews.length) % reviews.length);
  };

  return (
    <div id="home-view-container" className="animate-in fade-in duration-300">
      
      {/* 1. HERO SECTION WITH IMAGE SLIDE */}
      <section id="hero" className="relative h-[620px] w-full flex items-center justify-center bg-stone-950 overflow-hidden">
        
        {/* Background backdrop image with low focus mask */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=2000&q=80"
            alt="Bella Vista Mountain Chalet Panorama"
            className="h-full w-full object-cover opacity-50 select-none scale-105 animate-pulse duration-10000"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-stone-950/40 via-stone-900/60 to-stone-950/90" />
        </div>

        {/* Hero content container */}
        <div className="relative z-10 mx-auto max-w-5xl px-6 text-center space-y-6">
          <span className="font-mono text-[11px] uppercase tracking-widest text-amber-400 font-bold bg-amber-950/60 border border-amber-900/50 px-3 py-1.5 rounded-full inline-block">
            🌿 Alpine Forest Sanctuary
          </span>
          
          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Disconnect to Reconnect at <br />
            <span className="text-amber-300">Bella Vista Retreat</span>
          </h1>

          <p className="mx-auto max-w-2xl text-stone-300 text-sm sm:text-base font-light leading-relaxed">
            A premium single-property homestay built with local river rocks, old pine timber beams, and modern custom amenities. Experience pristine mountain air, starry skylight lofts, and warm hospitality.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              id="btn-hero-reserve"
              onClick={() => onNavigate('booking')}
              className="rounded-xl bg-amber-800 px-7 py-3.5 text-sm font-semibold text-white shadow-xl shadow-amber-950/25 transition-all hover:bg-amber-900 active:scale-95"
            >
              Verify Availability
            </button>
            <button
              id="btn-hero-rooms"
              onClick={() => onNavigate('rooms')}
              className="rounded-xl border border-stone-400 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-sm transition-all hover:bg-white hover:text-stone-950"
            >
              Explore Our Suites
            </button>
          </div>
        </div>

      </section>

      {/* 2. QUICK SCHEDULER WIDGET */}
      <section id="quick-scheduler" className="relative z-20 -mt-16 mx-auto max-w-5xl px-6">
        <form 
          onSubmit={handleQuickSearch}
          className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-xl grid grid-cols-1 sm:grid-cols-4 md:grid-cols-5 gap-4 items-end"
        >
          {/* Check In */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wide flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-amber-700" />
              Check In
            </label>
            <input
              id="qs-checkin"
              type="date"
              required
              value={quickCheckIn}
              min={new Date().toISOString().split("T")[0]}
              onChange={(e) => setQuickCheckIn(e.target.value)}
              className="w-full rounded-xl bg-stone-50 border border-stone-200 px-3.5 py-2.5 text-xs text-stone-800 focus:bg-white focus:border-amber-700 focus:outline-none"
            />
          </div>

          {/* Check Out */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wide flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-amber-700" />
              Check Out
            </label>
            <input
              id="qs-checkout"
              type="date"
              required
              value={quickCheckOut}
              min={quickCheckIn || new Date().toISOString().split("T")[0]}
              onChange={(e) => setQuickCheckOut(e.target.value)}
              className="w-full rounded-xl bg-stone-50 border border-stone-200 px-3.5 py-2.5 text-xs text-stone-800 focus:bg-white focus:border-amber-700 focus:outline-none"
            />
          </div>

          {/* Select Suit */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wide flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-amber-700" />
              Preferred suite
            </label>
            <select
              id="qs-room"
              value={quickRoom}
              onChange={(e) => setQuickRoom(e.target.value)}
              className="w-full rounded-xl bg-stone-50 border border-stone-200 px-3.5 py-2.5 text-xs text-stone-800 focus:bg-white focus:border-amber-700 focus:outline-none"
            >
              <option value="">Any Premium Room</option>
              {rooms.map(r => (
                <option key={r.id} value={r.id}>{r.title} (${r.price})</option>
              ))}
            </select>
          </div>

          {/* Guests count */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wide flex items-center gap-1.5">
              <Users className="h-3.5 w-3.5 text-amber-700" />
              Travelers
            </label>
            <select
              id="qs-guests"
              value={quickGuests}
              onChange={(e) => setQuickGuests(e.target.value)}
              className="w-full rounded-xl bg-stone-50 border border-stone-200 px-3.5 py-2.5 text-xs text-stone-800 focus:bg-white focus:border-amber-700 focus:outline-none"
            >
              <option value="1">1 Guest</option>
              <option value="2">2 Guests</option>
              <option value="3">3 Guests Max</option>
            </select>
          </div>

          {/* Action button */}
          <button
            id="btn-qs-submit"
            type="submit"
            className="w-full rounded-xl bg-amber-800 py-3 text-xs font-semibold text-white shadow-md hover:bg-amber-900 transition-all flex items-center justify-center gap-1.5 h-10.5 active:scale-95 cursor-pointer"
          >
            Check Status
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </section>

      {/* Helper to sync checkin/checkout dates minimum boundary */}
      {(() => {
        function setCheckInDate(e: React.ChangeEvent<HTMLInputElement>) {
          const checkinVal = e.target.value;
          setQuickCheckIn(checkinVal);
          if (quickCheckOut && new Date(quickCheckOut) <= new Date(checkinVal)) {
            setQuickCheckOut('');
          }
        }
      })()}

      {/* 3. HIGHLIGHTS & AMENITIES BENTO GRID */}
      <section id="highlights" className="mx-auto max-w-7xl px-6 py-20">
        
        {/* Caption */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <span className="font-mono text-xs uppercase tracking-widest text-amber-800 font-bold block">
            Crafted Homestay Experience
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight">
            Enjoy the Pure Soul of the Peaks
          </h2>
          <p className="text-stone-500 text-sm font-light">
            Each corner of Bella Vista has been custom styled by hand using natural slate stone tiles, old structural timber beams, and linen fiber layers to foster calm and authentic peace.
          </p>
        </div>

        {/* Highlights grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="group rounded-2xl bg-stone-50 border border-stone-200/50 p-8 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-800 mb-6 group-hover:scale-110 transition-transform">
              <Flame className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-stone-900 mb-3">Stone Fireplace shared Lounge</h3>
            <p className="text-stone-500 text-sm leading-relaxed font-light">
              Unwind inside our woodfire lounge. Sip freshly gathered herbal infusions from the garden, read from our loaded mountain library, and meet other travelers.
            </p>
          </div>

          <div className="group rounded-2xl bg-stone-50 border border-stone-200/50 p-8 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-800 mb-6 group-hover:scale-110 transition-transform">
              <Soup className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-stone-900 mb-3">Fresh Greenhouse Ingredients</h3>
            <p className="text-stone-500 text-sm leading-relaxed font-light">
              Guests are welcome to collect organic tomatoes, mountain herbs, and wild berries from our active greenhouse for delicious kitchen-cooked morning plates.
            </p>
          </div>

          <div className="group rounded-2xl bg-stone-50 border border-stone-200/50 p-8 hover:bg-white hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-800 mb-6 group-hover:scale-110 transition-transform">
              <Shield className="h-6 w-6" />
            </div>
            <h3 className="font-display text-lg font-bold text-stone-900 mb-3">Safe & Peaceful Eco Environment</h3>
            <p className="text-stone-500 text-sm leading-relaxed font-light">
              Far removed from city sirens, our estate provides zero noise pollution and pristine night skies. Fully gated and secure with round-the-clock host assistance.
            </p>
          </div>

        </div>

      </section>

      {/* 4. ROOMS SHOWCASE */}
      <section id="featured-rooms" className="bg-stone-50 py-20 px-6 border-y border-stone-250/20">
        <div className="mx-auto max-w-7xl">
          
          <div className="flex flex-col md:flex-row items-start md:items-end justify-between mb-12 gap-4">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-amber-800 font-bold block">Exclusive Lodgings</span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight mt-1">Our Styled Suites & Cottages</h2>
            </div>
            <button
              id="btn-all-rooms"
              onClick={() => onNavigate('rooms')}
              className="group text-sm font-semibold text-amber-800 flex items-center gap-1 hover:text-amber-900 cursor-pointer"
            >
              Compare all amenities
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {rooms.slice(0, 3).map((r) => (
              <div 
                id={`featured-room-card-${r.id}`}
                key={r.id} 
                className="group rounded-2xl bg-white border border-stone-200/70 overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col h-full"
              >
                {/* Image showcase */}
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={r.images[0]}
                    alt={r.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute top-4 right-4 rounded-xl bg-stone-900/80 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm font-mono">
                    ${r.price} / night
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col flex-grow space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs text-stone-500 font-medium">
                      <span>{r.size}</span>
                      <span>•</span>
                      <span>{r.view}</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-stone-900 group-hover:text-amber-800 transition-colors">
                      {r.title}
                    </h3>
                  </div>

                  <p className="text-stone-500 text-xs leading-relaxed font-light line-clamp-3">
                    {r.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-2">
                    {r.amenities.slice(0, 3).map((amenity, idx) => (
                      <span 
                        key={idx} 
                        className="rounded-lg bg-stone-100 px-2.5 py-1 text-[10px] text-stone-600 font-mono"
                      >
                        {amenity}
                      </span>
                    ))}
                    {r.amenities.length > 3 && (
                      <span className="rounded-lg bg-amber-50 px-2 py-1 text-[10px] text-amber-800 font-bold font-mono">
                        +{r.amenities.length - 3} more
                      </span>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="pt-4 mt-auto border-t border-stone-100 flex items-center justify-between gap-4">
                    <button
                      id={`btn-view-details-${r.id}`}
                      onClick={() => onNavigate('rooms', { selectedRoomId: r.id })}
                      className="text-xs font-semibold text-stone-600 hover:text-amber-800 cursor-pointer"
                    >
                      View Details & Sliders
                    </button>
                    <button
                      id={`btn-book-room-${r.id}`}
                      onClick={() => onNavigate('booking', { roomId: r.id })}
                      className="rounded-xl bg-amber-800/10 px-4 py-2 text-xs font-bold text-amber-800 hover:bg-amber-800 hover:text-white transition-all cursor-pointer"
                    >
                      Reserve Now
                    </button>
                  </div>
                </div>

              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 5. SPLIT WEATHER & NEWS SECTION */}
      <section id="valley-weather-news" className="mx-auto max-w-7xl px-6 py-20 grid grid-cols-1 md:grid-cols-3 gap-12 items-center">
        
        {/* Left explanation text */}
        <div className="md:col-span-2 space-y-6">
          <span className="font-mono text-xs uppercase tracking-widest text-amber-800 font-bold block">Realtime Mountain Status</span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 tracking-tight">
            How is Peak District Tasting Today?
          </h2>
          <p className="text-stone-500 text-sm font-light leading-relaxed">
            Our micro weather tracker on top of Alpine Meadows updates every hour. Perfect mountain conditions allow for majestic starry skylights where guests can witness nebulae directly through telescope docks in our Attic Loft, or gather pinecones along standard trails.
          </p>
          
          <div className="grid grid-cols-2 gap-6 pt-4 text-sm text-stone-600 font-light font-display">
            <div className="border-l-4 border-amber-800 pl-4 space-y-1">
              <strong className="text-stone-900 font-bold block text-base font-mono">1.5km Ridge</strong>
              <span>Close distance to majestic wild forest walks.</span>
            </div>
            <div className="border-l-4 border-amber-800 pl-4 space-y-1">
              <strong className="text-stone-900 font-bold block text-base font-mono">2,100 Ft High</strong>
              <span>Safe distance above standard peak misting, guaranteeing clean breeze.</span>
            </div>
          </div>
        </div>

        {/* Right weather widget */}
        <div id="weather-integration-column">
          <WeatherWidget />
        </div>

      </section>

      {/* 6. TESTIMONIALS SLIDER */}
      {reviews.length > 0 && (
        <section id="testimonials" className="bg-amber-950 text-amber-50 py-20 px-6 overflow-hidden relative">
          
          <div className="absolute inset-0 z-0 opacity-10">
            <div className="absolute -top-1/4 -right-1/4 w-96 h-96 rounded-full bg-amber-500 blur-3xl" />
          </div>

          <div className="relative z-10 mx-auto max-w-4xl text-center space-y-8">
            <span className="font-mono text-xs uppercase tracking-widest text-amber-400 font-bold tracking-widest">
              Live Echoes From Friends
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
              Shared Memories in Our Guest Journal
            </h2>

            <div className="min-h-[180px] flex items-center justify-center px-4">
              <div className="space-y-4 animate-in fade-in duration-300">
                <div className="flex justify-center gap-1">
                  {[...Array(reviews[activeTestimonial]?.rating || 5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <blockquote className="text-lg sm:text-xl font-light italic leading-relaxed text-stone-200">
                  "{reviews[activeTestimonial]?.comment}"
                </blockquote>
                <cite className="font-mono text-xs uppercase tracking-widest text-amber-300 font-semibold block not-italic">
                  — {reviews[activeTestimonial]?.name} (Stayed {reviews[activeTestimonial]?.createdAt || 'June 2026'})
                </cite>
              </div>
            </div>

            {/* Testimonials Controls */}
            {reviews.length > 1 && (
              <div id="testimonials-controls" className="flex items-center justify-center gap-6">
                <button
                  id="btn-prev-testimonial"
                  onClick={handlePrevTestimonial}
                  className="rounded-full border border-amber-850 bg-amber-900/40 p-2.5 text-amber-100 hover:bg-amber-900 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="text-xs text-amber-300 uppercase tracking-widest font-bold font-mono">
                  {activeTestimonial + 1} / {reviews.length}
                </span>
                <button
                  id="btn-next-testimonial"
                  onClick={handleNextTestimonial}
                  className="rounded-full border border-amber-850 bg-amber-900/40 p-2.5 text-amber-100 hover:bg-amber-900 transition-colors cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 7. FAQS SECTION */}
      <section id="faqs" className="mx-auto max-w-4xl px-6 py-20">
        
        <div className="text-center space-y-3 mb-12">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-800 mx-auto">
            <HelpCircle className="h-5 w-5" />
          </div>
          <h2 className="font-display text-3xl font-bold text-stone-900 tracking-tight">
            Frequently Asked Guest Inquiries
          </h2>
          <p className="text-xs text-stone-500 max-w-md mx-auto">
            Check some common mountain policies prepared to make your flight and drive as smooth as possible.
          </p>
        </div>

        <div className="divide-y divide-stone-200/80 border-y border-stone-200/80">
          {faqs.map((faq, idx) => (
            <div id={`faq-accordion-item-${idx}`} key={idx} className="py-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <h3 className="font-display font-bold text-stone-900 text-sm leading-tight md:col-span-1 flex items-start gap-2">
                <span className="text-amber-800 font-mono text-xs">Q{idx+1}.</span>
                {faq.q}
              </h3>
              <p className="text-stone-500 text-xs md:col-span-2 leading-relaxed font-light">
                {faq.a}
              </p>
            </div>
          ))}
        </div>

      </section>

      {/* 8. CALL TO ACTION SECTION */}
      <section id="cta" className="mx-auto max-w-7xl px-6 pb-20">
        <div className="relative rounded-3xl bg-amber-900 text-white p-12 overflow-hidden shadow-xl text-center space-y-6">
          <div className="absolute inset-0 z-0">
            <img 
              src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1400&q=80" 
              alt="Shared Hearth Lounge Cozy Mood" 
              className="w-full h-full object-cover opacity-20 filter grayscale"
            />
          </div>

          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <span className="font-mono text-[10px] uppercase tracking-widest text-amber-300 font-bold">
              Secure Your High-Altitude Escape
            </span>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-tight">
              Ready to Breathe Misty Pine Air?
            </h2>
            <p className="text-amber-100 text-sm font-light leading-relaxed">
              Place a pending inquiry with our digital host. You will receive final booking confirmation emails with deep trail guidelines within an hour.
            </p>
            
            <div className="pt-4">
              <button
                id="btn-cta-booking"
                onClick={() => onNavigate('booking')}
                className="rounded-xl bg-white px-8 py-4 text-sm font-bold text-amber-950 shadow-lg hover:bg-stone-50 transition-all cursor-pointer active:scale-95"
              >
                Inquire Check-In Dates
              </button>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
