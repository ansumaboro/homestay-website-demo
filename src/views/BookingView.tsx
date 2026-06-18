/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Room, Booking } from '../types';
import { apiService } from '../apiService';
import { Calendar, Users, FileText, CheckCircle2, ChevronRight, Calculator, RefreshCw, AlertCircle, PhoneCall, Mail } from 'lucide-react';

interface BookingViewProps {
  rooms: Room[];
  prefilledData?: {
    checkIn?: string;
    checkOut?: string;
    roomId?: string;
    guests?: number;
  };
  onBookingSuccess: (newBooking: Booking) => void;
}

export default function BookingView({ rooms, prefilledData, onBookingSuccess }: BookingViewProps) {
  // Booking fields state
  const [roomId, setRoomId] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState(2);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');

  // UI state
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [step, setStep] = useState(1); // 1: Select dates, 2: Insert contact details, 3: Completed success
  const [createdBooking, setCreatedBooking] = useState<Booking | null>(null);

  // Sync pre-filled values
  useEffect(() => {
    if (prefilledData) {
      if (prefilledData.roomId) setRoomId(prefilledData.roomId);
      if (prefilledData.checkIn) setCheckIn(prefilledData.checkIn);
      if (prefilledData.checkOut) setCheckOut(prefilledData.checkOut);
      if (prefilledData.guests) setGuests(Number(prefilledData.guests));
    } else if (rooms.length > 0 && !roomId) {
      setRoomId(rooms[0].id);
    }
  }, [prefilledData, rooms]);

  const selectedRoom = rooms.find(r => r.id === roomId);

  // Pricing calculations
  const getNightsCount = (): number => {
    if (!checkIn || !checkOut) return 0;
    const cin = new Date(checkIn);
    const cout = new Date(checkOut);
    if (cout <= cin) return 0;
    const diff = Math.abs(cout.getTime() - cin.getTime());
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  const nights = getNightsCount();
  const totalPrice = selectedRoom ? nights * selectedRoom.price : 0;

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!roomId) {
      setErrorMsg("Please select a valid luxury suite.");
      return;
    }

    if (!checkIn || !checkOut) {
      setErrorMsg("Must choose both Check-In and Check-Out Dates.");
      return;
    }

    const cin = new Date(checkIn);
    const cout = new Date(checkOut);
    const today = new Date();
    today.setHours(0,0,0,0);

    if (cin < today) {
      setErrorMsg("Check-In date cannot be in the past.");
      return;
    }

    if (cout <= cin) {
      setErrorMsg("Check-Out date must be situated after Check-In.");
      return;
    }

    if (selectedRoom && guests > selectedRoom.capacity) {
      setErrorMsg(`This room accommodates maximum ${selectedRoom.capacity} guests. Adjust travelers or try another cottage.`);
      return;
    }

    setStep(2);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoom || loading) return;
    setErrorMsg(null);
    setLoading(true);

    try {
      const payload = {
        name,
        email,
        phone,
        roomId,
        roomTitle: selectedRoom.title,
        checkIn,
        checkOut,
        guests: Number(guests),
        specialRequests
      };

      const booking = await apiService.createBooking(payload);
      setCreatedBooking(booking);
      setStep(3);
      onBookingSuccess(booking);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to finalize reservation. Overlapping dates check tripped.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="booking-view-container" className="mx-auto max-w-5xl px-6 py-12 animate-in fade-in duration-300">
      
      {/* 1. PROGRESS GRAPH STEPS HINTS */}
      <div id="booking-progress-header" className="flex items-center justify-center gap-4 mb-12">
        <div className="flex items-center gap-2">
          <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold leading-none ${
            step >= 1 ? 'bg-amber-800 text-white' : 'bg-stone-200 text-stone-600'
          }`}>1</span>
          <span className={`text-xs font-semibold ${step >= 1 ? 'text-amber-800' : 'text-stone-400'}`}>Suite & Calendar</span>
        </div>
        <ChevronRight className="h-4 w-4 text-stone-300" />
        <div className="flex items-center gap-2">
          <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold leading-none ${
            step >= 2 ? 'bg-amber-800 text-white' : 'bg-stone-200 text-stone-600'
          }`}>2</span>
          <span className={`text-xs font-semibold ${step >= 2 ? 'text-amber-800' : 'text-stone-400'}`}>Traveler Details</span>
        </div>
        <ChevronRight className="h-4 w-4 text-stone-300" />
        <div className="flex items-center gap-2">
          <span className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold leading-none ${
            step === 3 ? 'bg-amber-800 text-white' : 'bg-stone-200 text-stone-600'
          }`}>3</span>
          <span className={`text-xs font-semibold ${step === 3 ? 'text-amber-800' : 'text-stone-400'}`}>Confirmation</span>
        </div>
      </div>

      {errorMsg && (
        <div id="booking-error-callout" className="mb-8 rounded-xl bg-red-50 border border-red-200 p-4 text-sm text-red-800 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <h5 className="font-bold">Reservation Condition Warning</h5>
            <p className="mt-0.5 leading-relaxed font-light">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* STEP 1: SELECT DATES & ROOM */}
      {step === 1 && (
        <div id="booking-step-1" className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Selector parameters column */}
          <form onSubmit={handleNextStep} className="lg:col-span-7 bg-white rounded-2xl border border-stone-200/80 p-6 sm:p-8 space-y-6 shadow-sm">
            <h2 className="font-display text-xl font-bold text-stone-900 border-b border-stone-100 pb-3 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-amber-700" />
              Check In Dates & Lodging Selection
            </h2>

            {/* Select Room */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wide">Choose Your Suite</label>
              <select
                id="booking-room-select"
                required
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                className="w-full rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-sm text-stone-800 focus:bg-white focus:border-amber-800 focus:outline-none"
              >
                {rooms.map((r) => (
                  <option key={r.id} value={r.id}>{r.title} — ${r.price}/night (Max {r.capacity} Guests)</option>
                ))}
              </select>
            </div>

            {/* Dates Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wide">Check-In Date</label>
                <input
                  id="booking-checkin"
                  type="date"
                  required
                  value={checkIn}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => {
                    const cin = e.target.value;
                    setCheckIn(cin);
                    if (checkOut && new Date(checkOut) <= new Date(cin)) {
                      setCheckOut(''); // Reset if overlapping checkout
                    }
                  }}
                  className="w-full rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-sm text-stone-800 focus:bg-white focus:border-amber-800 focus:outline-none"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-stone-500 uppercase tracking-wide">Check-Out Date</label>
                <input
                  id="booking-checkout"
                  type="date"
                  required
                  value={checkOut}
                  min={checkIn || new Date().toISOString().split("T")[0]}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-sm text-stone-800 focus:bg-white focus:border-amber-800 focus:outline-none"
                />
              </div>
            </div>

            {/* Travelers select */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wide flex items-center justify-between">
                <span>Number of Travelers</span>
                {selectedRoom && <span className="text-[10px] text-amber-800 font-bold">Room Max Capacity: {selectedRoom.capacity} Guests</span>}
              </label>
              <select
                id="booking-guests-select"
                required
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="w-full rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-sm text-stone-800 focus:bg-white focus:border-amber-800 focus:outline-none"
              >
                <option value="1">1 Traveler</option>
                <option value="2">2 Travelers</option>
                {selectedRoom && selectedRoom.capacity >= 3 && <option value="3">3 Travelers</option>}
              </select>
            </div>

            {/* Submit step */}
            <button
              id="btn-booking-next"
              type="submit"
              className="w-full rounded-xl bg-amber-800 py-3.5 text-center text-sm font-semibold text-white hover:bg-amber-900 shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
            >
              Continue to Traveler Details
              <ChevronRight className="h-4 w-4" />
            </button>
          </form>

          {/* Right Column: Dynamic Price breaks Estimator */}
          <div id="booking-sidebar-step1" className="lg:col-span-5 bg-stone-50 rounded-2xl border border-stone-200/50 p-6 space-y-6">
            <h3 className="font-display font-bold text-stone-900 border-b border-stone-200/50 pb-3 flex items-center gap-2">
              <Calculator className="h-4.5 w-4.5 text-amber-800" />
              Dynamic Cost Estimator
            </h3>

            {selectedRoom ? (
              <div className="space-y-5">
                {/* Visual mini-view */}
                <div className="rounded-xl overflow-hidden h-32 relative bg-stone-200">
                  <img src={selectedRoom.images[0]} alt={selectedRoom.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-stone-950/20" />
                  <div className="absolute bottom-3 left-3 text-white">
                    <h4 className="font-display font-bold text-sm leading-tight">{selectedRoom.title}</h4>
                    <span className="text-[10px] font-mono opacity-80">{selectedRoom.size} Private Suite</span>
                  </div>
                </div>

                <div className="space-y-3.5 text-xs text-stone-600 font-light font-mono border-b border-stone-200/80 pb-5">
                  <div className="flex justify-between items-center">
                    <span>Selected Room rate:</span>
                    <span className="font-semibold text-stone-950">${selectedRoom.price} / night</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Duration Nights:</span>
                    <span className="font-semibold text-stone-950">{nights} nights</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Dates Matrix:</span>
                    <span className="font-semibold text-stone-950">{checkIn || 'YYYY-MM-DD'} to {checkOut || 'YYYY-MM-DD'}</span>
                  </div>
                </div>

                <div className="flex items-baseline justify-between pt-1">
                  <span className="font-display text-sm font-bold text-stone-900">Estimated Total Rate</span>
                  <div className="text-right">
                    <span className="text-2xl font-display font-extrabold text-amber-900 block">${totalPrice}</span>
                    <span className="text-[10px] text-stone-500 font-mono tracking-wide mt-0.5 leading-none block">Inquiries are completely free of fee</span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-xs text-stone-500 font-light italic text-center py-6">
                Choose a homestay cabin to observe dynamic price estimators.
              </p>
            )}
          </div>

        </div>
      )}

      {/* STEP 2: PREPARE PERSONAL DETAILS FORM */}
      {step === 2 && (
        <form onSubmit={handleFinalSubmit} className="max-w-xl mx-auto bg-white rounded-2xl border border-stone-200/80 p-6 sm:p-8 space-y-6 shadow-md">
          <h2 className="font-display text-xl font-bold text-stone-900 border-b border-stone-100 pb-3 flex items-center gap-2">
            <FileText className="h-5 w-5 text-amber-700" />
            Guest Verification Profile
          </h2>

          <div className="bg-amber-50 rounded-xl p-4 border border-amber-200/50 flex flex-col gap-1 text-xs text-amber-800 leading-relaxed font-light">
            <div className="font-semibold flex items-center gap-1">🌿 Stay Schedule Pre-check Done</div>
            <span>Selected Suite: <strong>{selectedRoom?.title}</strong></span>
            <span>Period Checklist: <strong>{checkIn} to {checkOut} ({nights} nights)</strong></span>
            <span>Total estimation: <strong>${totalPrice} USD</strong></span>
          </div>

          {/* Full Name */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-500 uppercase tracking-wide">Full Name</label>
            <input
              id="booking-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Gillian Vance"
              className="w-full rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-sm text-stone-800 focus:bg-white focus:border-amber-800 focus:outline-none"
            />
          </div>

          {/* Email Address */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-500 uppercase tracking-wide">Email Address</label>
            <input
              id="booking-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="gillian@vancetravels.com"
              className="w-full rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-sm text-stone-800 focus:bg-white focus:border-amber-800 focus:outline-none"
            />
          </div>

          {/* Phone Number */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-500 uppercase tracking-wide">Phone Number</label>
            <input
              id="booking-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 (555) 789-1022"
              className="w-full rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-sm text-stone-800 focus:bg-white focus:border-amber-800 focus:outline-none"
            />
          </div>

          {/* Special Requests */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-stone-500 uppercase tracking-wide flex justify-between items-center">
              <span>Special Requests</span>
              <span className="text-[10px] text-stone-400 font-mono italic">Optional</span>
            </label>
            <textarea
              id="booking-special-requests"
              rows={3}
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
              placeholder="e.g. Vegan sheets requested, travelling with 1 service lapdog, late check-in at 7:30 PM"
              className="w-full rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-sm text-stone-800 focus:bg-white focus:border-amber-800 focus:outline-none resize-none font-light"
            />
          </div>

          {/* Operations Actions Buttons */}
          <div className="flex gap-4 pt-4 border-t border-stone-150">
            <button
              id="btn-booking-back"
              type="button"
              onClick={() => setStep(1)}
              className="rounded-xl border border-stone-200 text-stone-600 px-5 text-sm font-semibold hover:bg-stone-55 cursor-pointer"
            >
              Back
            </button>
            <button
              id="btn-booking-submit"
              type="submit"
              disabled={loading}
              className="flex-1 rounded-xl bg-amber-800 py-3.5 text-center text-sm font-semibold text-white hover:bg-amber-900 hover:shadow shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:bg-stone-200"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Securing dates...
                </>
              ) : (
                "Place Booking Inquiry"
              )}
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: BOOKING INQUIRY SUCCESS CONFIRMATION DISPLAY */}
      {step === 3 && createdBooking && (
        <div id="booking-success-screen" className="max-w-xl mx-auto bg-white rounded-3xl border border-emerald-150 p-8 text-center space-y-6 shadow-xl animate-in zoom-in-95 duration-200">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-800 mx-auto border border-emerald-200 shadow-sm animate-bounce">
            <CheckCircle2 className="h-9 w-9" />
          </div>

          <div className="space-y-2">
            <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full">
              Inquiry Submitted Successfully
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900 mt-2">
              Stay Request Placed for review
            </h2>
            <p className="text-stone-500 text-sm font-light leading-relaxed max-w-sm mx-auto">
              Our digital host has safe locked room availability for you. We are finalizing review coordinates.
            </p>
          </div>

          {/* Booking receipt details */}
          <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200/65 text-left text-xs font-mono text-stone-600 space-y-3">
            <div className="flex justify-between items-center font-bold text-stone-900 border-b border-stone-200/80 pb-2.5">
              <span>Booking Reference:</span>
              <span className="text-amber-800 uppercase text-sm block tracking-wider">{createdBooking.id}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Guest Lead Name:</span>
              <span className="font-semibold text-stone-900">{createdBooking.name}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Assigned Suite:</span>
              <span className="font-semibold text-stone-900">{createdBooking.roomTitle}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Check-In Schedule:</span>
              <span className="font-semibold text-stone-900">{createdBooking.checkIn}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Check-Out Schedule:</span>
              <span className="font-semibold text-stone-900">{createdBooking.checkOut}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Guests Count:</span>
              <span className="font-semibold text-stone-900">{createdBooking.guests} Traveler(s)</span>
            </div>
            <div className="flex justify-between items-center border-t border-stone-200/60 pt-2.5 text-stone-800 font-bold">
              <span>Total Price (EST):</span>
              <span className="text-amber-900 text-sm font-display">${createdBooking.totalPrice} USD</span>
            </div>
          </div>

          {/* Interactive hints */}
          <div className="bg-amber-50/70 border border-amber-100 rounded-xl p-4 text-xs text-left text-amber-900 font-light flex items-start gap-3 leading-relaxed">
            <div className="pt-0.5 space-y-1.5">
              <span className="font-bold block">✈️ Next steps checklist:</span>
              <ul className="list-disc pl-4 space-y-1">
                <li>We have simulated automatic trigger emails sent to: <strong>{createdBooking.email}</strong>.</li>
                <li>The host on duty (admin@homestay.com) receives text notifications immediately.</li>
                <li>Upon owner approval (review Status: APPROVED), the room calendars will seal these dates for your safe arrival.</li>
              </ul>
            </div>
          </div>

          {/* Call / mail direct shortcuts */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-xs font-semibold text-stone-500 pt-2">
            <a href="tel:+15552345678" className="flex items-center gap-1.5 hover:text-amber-900">
              <PhoneCall className="h-4 w-4" /> Direct Phone Assistance
            </a>
            <span className="hidden sm:inline text-stone-300">|</span>
            <a href="mailto:welcome@bellavistaretreat.com" className="flex items-center gap-1.5 hover:text-amber-900">
              <Mail className="h-4 w-4" /> Mail Support desk
            </a>
          </div>

        </div>
      )}

    </div>
  );
}
