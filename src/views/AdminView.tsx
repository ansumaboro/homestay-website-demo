/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Room, Booking, Review, GalleryImage } from '../types';
import { apiService } from '../apiService';
import { 
  Lock, LayoutDashboard, Key, Image, CalendarRange, Star, RefreshCw, 
  CheckCircle2, XCircle, Trash2, Edit3, DollarSign, Users, ShieldCheck, 
  TrendingUp, Percent, Check, AlertTriangle, CalendarDays, PlusCircle, ArrowUpDown
} from 'lucide-react';

interface AdminViewProps {
  rooms: Room[];
  bookings: Booking[];
  reviews: Review[];
  gallery: GalleryImage[];
  isAdminLoggedIn: boolean;
  onLoginAdminSuccess: () => void;
  onLogoutAdmin: () => void;
  onUpdateRooms: (rooms: Room[]) => void;
  onUpdateBookings: (bookings: Booking[]) => void;
  onUpdateReviews: (reviews: Review[]) => void;
  onUpdateGallery: (gallery: GalleryImage[]) => void;
}

export default function AdminView({
  rooms, bookings, reviews, gallery, isAdminLoggedIn,
  onLoginAdminSuccess, onLogoutAdmin, onUpdateRooms, onUpdateBookings, onUpdateReviews, onUpdateGallery
}: AdminViewProps) {
  
  // Login State
  const [email, setEmail] = useState('admin@homestay.com');
  const [password, setPassword] = useState('admin123');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Nav inside Admin View
  const [activeTab, setActiveTab] = useState<'dashboard' | 'bookings' | 'rooms' | 'gallery' | 'reviews'>('dashboard');

  // Room editing/creating state
  const [isAddingRoom, setIsAddingRoom] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [roomFormTitle, setRoomFormTitle] = useState('');
  const [roomFormPrice, setRoomFormPrice] = useState(150);
  const [roomFormCapacity, setRoomFormCapacity] = useState(2);
  const [roomFormSize, setRoomFormSize] = useState('45 m²');
  const [roomFormView, setRoomFormView] = useState('Mountain View');
  const [roomFormDesc, setRoomFormDesc] = useState('');
  const [roomFormAmenities, setRoomFormAmenities] = useState('High-speed WiFi, Private Stone Balcony, King Size Bed');
  const [roomFormImage, setRoomFormImage] = useState('https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80');

  // Blocked dates states
  const [blockingRoomId, setBlockingRoomId] = useState<string | null>(null);
  const [blockingDatesInput, setBlockingDatesInput] = useState(''); // comma separated YYYY-MM-DD
  const [blockedDatesList, setBlockedDatesList] = useState<string[]>([]);

  // Gallery add state
  const [gFormImage, setGFormImage] = useState('');
  const [gFormTitle, setGFormTitle] = useState('');
  const [gFormCategory, setGFormCategory] = useState<'rooms' | 'exterior' | 'interior' | 'garden' | 'attractions'>('exterior');

  // Sync blocked dates list when blocking room changes
  useEffect(() => {
    if (blockingRoomId) {
      apiService.getBlockedDates(blockingRoomId)
        .then(res => setBlockedDatesList(res))
        .catch(err => console.error(err));
    }
  }, [blockingRoomId]);

  // Overall operations states
  const [actionLoading, setActionLoading] = useState(false);
  const [adminNotifyMsg, setAdminNotifyMsg] = useState<string | null>(null);

  const displayNotification = (msg: string) => {
    setAdminNotifyMsg(msg);
    setTimeout(() => setAdminNotifyMsg(null), 5000);
  };

  // --- ACTIONS ---

  // Admin login
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    try {
      const data = await apiService.login(email, password);
      localStorage.setItem('admin_token', data.token);
      onLoginAdminSuccess();
      displayNotification("Host logged in successfully.");
    } catch (err: any) {
      console.error(err);
      setLoginError(err.message || 'Verification rejected. Check credentials.');
    } finally {
      setLoginLoading(false);
    }
  };

  // Booking operations (approve / reject / complete / remove)
  const handleBookingStatusChange = async (id: string, status: Booking['status']) => {
    setActionLoading(true);
    try {
      const updated = await apiService.updateBookingStatus(id, status);
      const copy = bookings.map(b => b.id === id ? updated : b);
      onUpdateBookings(copy);
      displayNotification(`Booking status successfully changed to: ${status.toUpperCase()}`);
    } catch (err: any) {
      alert(err.message || "Failed to update booking status. Date overlaps detected.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleBookingDelete = async (id: string) => {
    if (!window.confirm("Verify: Are you absolutely confident about deleting this booking item? Irreversible.")) return;
    setActionLoading(true);
    try {
      await apiService.deleteBooking(id);
      onUpdateBookings(bookings.filter(b => b.id !== id));
      displayNotification("Booking record removed.");
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Rooms CRUD actions
  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);

    const amenitiesArr = roomFormAmenities.split(',').map(s => s.trim()).filter(Boolean);

    try {
      const rPayload = {
        title: roomFormTitle,
        description: roomFormDesc,
        images: [roomFormImage],
        amenities: amenitiesArr,
        price: Number(roomFormPrice),
        capacity: Number(roomFormCapacity),
        size: roomFormSize,
        view: roomFormView,
        rating: 4.8
      };

      if (editingRoomId) {
        // Edit
        const updated = await apiService.updateRoom(editingRoomId, rPayload);
        onUpdateRooms(rooms.map(r => r.id === editingRoomId ? updated : r));
        displayNotification("Room properties modified.");
      } else {
        // Add
        const added = await apiService.addRoom(rPayload);
        onUpdateRooms([...rooms, added]);
        displayNotification("New suite added successfully.");
      }

      // Reset
      setIsAddingRoom(false);
      setEditingRoomId(null);
      setRoomFormTitle('');
      setRoomFormDesc('');
      setRoomFormPrice(150);
      setRoomFormCapacity(2);
      setRoomFormSize('45 m²');
      setRoomFormView('Mountain View');
      setRoomFormAmenities('High-speed WiFi, Private Stone Balcony, King Size Bed');
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditRoomInit = (r: Room) => {
    setEditingRoomId(r.id);
    setRoomFormTitle(r.title);
    setRoomFormPrice(r.price);
    setRoomFormCapacity(r.capacity);
    setRoomFormSize(r.size);
    setRoomFormView(r.view);
    setRoomFormDesc(r.description);
    setRoomFormAmenities(r.amenities.join(', '));
    setRoomFormImage(r.images[0] || 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80');
    setIsAddingRoom(true);
  };

  const handleDeleteRoom = async (id: string) => {
    if (!window.confirm("Verify: Are you absolutely confident about removing this Room? Warning: Overlapping calendars and bookings will reset.")) return;
    setActionLoading(true);
    try {
      await apiService.deleteRoom(id);
      onUpdateRooms(rooms.filter(r => r.id !== id));
      // Re-fetch bookings in background since room delete cascading
      const bRes = await apiService.getBookings();
      onUpdateBookings(bRes);
      displayNotification("Suite entirely removed.");
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Calendar block dates
  const handleSaveBlockedDates = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockingRoomId) return;

    setActionLoading(true);
    const splitDates = blockingDatesInput.split(',').map(s => s.trim()).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d));
    
    // Union existing with new
    const finalBlocked = Array.from(new Set([...blockedDatesList, ...splitDates]));

    try {
      const res = await apiService.updateBlockedDates(blockingRoomId, finalBlocked);
      setBlockedDatesList(res.dates);
      setBlockingDatesInput('');
      displayNotification("Suite dates successfully blocked on reservation systems.");
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemoveBlockedDate = async (dateToRemove: string) => {
    if (!blockingRoomId) return;
    setActionLoading(true);
    const final = blockedDatesList.filter(d => d !== dateToRemove);
    try {
      const res = await apiService.updateBlockedDates(blockingRoomId, final);
      setBlockedDatesList(res.dates);
      displayNotification("Dates successfully unblocked.");
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Photobook actions
  const handleAddGalleryImage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gFormImage || !gFormTitle) return;

    setActionLoading(true);
    try {
      const added = await apiService.addGalleryImage({
        image: gFormImage,
        category: gFormCategory,
        title: gFormTitle
      });
      onUpdateGallery([...gallery, added]);
      setGFormImage('');
      setGFormTitle('');
      displayNotification("New photo registered in public gallery.");
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteGalleryImage = async (id: string) => {
    setActionLoading(true);
    try {
      await apiService.deleteGalleryImage(id);
      onUpdateGallery(gallery.filter(g => g.id !== id));
      displayNotification("Image eliminated from photobook.");
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Reviews actions
  const handleApproveReview = async (id: string) => {
    setActionLoading(true);
    try {
      const updated = await apiService.approveReview(id);
      onUpdateReviews(reviews.map(r => r.id === id ? updated : r));
      displayNotification("Review verified and published to Guest Book.");
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteReview = async (id: string) => {
    setActionLoading(true);
    try {
      await apiService.deleteReview(id);
      onUpdateReviews(reviews.filter(r => r.id !== id));
      displayNotification("Review comment entirely deleted.");
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // --- STATS ANALYTICS CALCULATIONS ---

  const totalBookingsCount = bookings.length;
  const approvedBookings = bookings.filter(b => b.status === 'approved' || b.status === 'completed');
  
  // Total pricing revenue aggregate
  const totalRevenueEstimate = approvedBookings.reduce((acc, curr) => acc + curr.totalPrice, 0);

  // Occupancy rate calculation (total approved nights/365 % estimation)
  const occupancyRate = totalBookingsCount > 0 
    ? Math.round((approvedBookings.length / totalBookingsCount) * 100) 
    : 0;

  const pendingBookings = bookings.filter(b => b.status === 'pending');
  const pendingReviews = reviews.filter(r => !r.approved);

  // --- RENDERING ROUTER ---

  if (!isAdminLoggedIn) {
    return (
      <div id="admin-login-box" className="mx-auto max-w-md px-6 py-20 animate-in zoom-in-95 duration-200">
        <form onSubmit={handleAdminLogin} className="bg-white rounded-3xl border border-stone-200/80 p-8 space-y-6 shadow-2xl">
          <div className="text-center space-y-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-800 text-white mx-auto shadow shadow-amber-800/15">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-extrabold text-stone-900">Hosts Security Portal</h2>
            <p className="text-xs text-stone-500 font-light max-w-xs mx-auto">
              Please insert direct authentication credentials to access booking operations.
            </p>
          </div>

          {loginError && (
            <div id="login-error" className="rounded-xl bg-red-50 border border-red-250 p-3.5 text-xs text-red-900 flex items-start gap-2.5 leading-relaxed">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-red-700" />
              <span>{loginError}</span>
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest font-mono">Mail address</label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@homestay.com"
                className="w-full rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-xs text-stone-800 focus:bg-white focus:border-amber-850 focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-500 uppercase tracking-widest font-mono">Safety password</label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl bg-stone-50 border border-stone-200 px-4 py-3 text-xs text-stone-800 focus:bg-white focus:border-amber-850 focus:outline-none"
              />
            </div>
          </div>

          <button
            id="btn-login-submit"
            type="submit"
            disabled={loginLoading}
            className="w-full rounded-xl bg-amber-800 py-3.5 text-center text-xs font-bold text-white hover:bg-amber-900 shadow active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:bg-stone-300"
          >
            {loginLoading && <RefreshCw className="h-4 w-4 animate-spin" />}
            Unlock Board
          </button>

          <div className="bg-amber-50/60 border border-amber-200 p-3 rounded-xl text-center text-[10px] text-amber-900 font-mono">
            💡 Immediate Demo login: <strong className="font-bold">admin@homestay.com</strong> / <strong className="font-bold">admin123</strong>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div id="admin-dashboard-container" className="mx-auto max-w-7xl px-6 py-12 animate-in fade-in duration-300 space-y-10">
      
      {/* 2. HEADER TAB CONTROLS LAYOUT */}
      <div className="flex flex-col md:flex-row items-center justify-between border-b border-stone-200/80 pb-6 gap-4">
        <div>
          <span className="font-mono text-[10px] uppercase font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
            🛡️ Secure Admin Verified Session
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-stone-900 mt-2">Bella Vista Control Room</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            id="btn-admin-tab-summary"
            onClick={() => setActiveTab('dashboard')}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'dashboard' ? 'bg-amber-800 text-white shadow-sm' : 'bg-white border border-stone-200 text-stone-600 hover:text-amber-800'
            }`}
          >
            Dashboard
          </button>
          <button
            id="btn-admin-tab-bookings"
            onClick={() => setActiveTab('bookings')}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer relative ${
              activeTab === 'bookings' ? 'bg-amber-800 text-white shadow-sm' : 'bg-white border border-stone-200 text-stone-600 hover:text-amber-800'
            }`}
          >
            Bookings
            {pendingBookings.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 h-4.5 w-4.5 bg-red-600 text-[9px] font-bold text-white rounded-full flex items-center justify-center font-mono">
                {pendingBookings.length}
              </span>
            )}
          </button>
          <button
            id="btn-admin-tab-rooms"
            onClick={() => setActiveTab('rooms')}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'rooms' ? 'bg-amber-800 text-white shadow-sm' : 'bg-white border border-stone-200 text-stone-600 hover:text-amber-800'
            }`}
          >
            Suites & Prices
          </button>
          <button
            id="btn-admin-tab-gallery"
            onClick={() => setActiveTab('gallery')}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'gallery' ? 'bg-amber-800 text-white shadow-sm' : 'bg-white border border-stone-200 text-stone-600 hover:text-amber-800'
            }`}
          >
            Photobook
          </button>
          <button
            id="btn-admin-tab-reviews"
            onClick={() => setActiveTab('reviews')}
            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all cursor-pointer relative ${
              activeTab === 'reviews' ? 'bg-amber-800 text-white shadow-sm' : 'bg-white border border-stone-200 text-stone-600 hover:text-amber-800'
            }`}
          >
            Reviews Queue
            {pendingReviews.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 h-4.5 w-4.5 bg-orange-600 text-[9px] font-bold text-white rounded-full flex items-center justify-center font-mono">
                {pendingReviews.length}
              </span>
            )}
          </button>
          <button
            id="btn-admin-logout"
            onClick={onLogoutAdmin}
            className="rounded-xl border border-red-250 text-red-700 px-4 py-2.5 text-xs font-semibold hover:bg-red-50 cursor-pointer"
          >
            Lock Out Session
          </button>
        </div>
      </div>

      {/* Notifications prompt on action */}
      {adminNotifyMsg && (
        <div id="admin-notification" className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs text-emerald-950 font-medium flex items-center gap-2 animate-in zoom-in-95">
          <CheckCircle2 className="h-4.5 w-4.5 text-emerald-700 font-bold" />
          <span>{adminNotifyMsg}</span>
        </div>
      )}

      {/* --- TAB VIEW 1: ANALYTICS SUMMARY DASHBOARD --- */}
      {activeTab === 'dashboard' && (
        <div id="admin-summary-layout" className="space-y-10">
          
          {/* Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 flex items-center gap-4 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                <DollarSign className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] text-stone-400 font-mono tracking-wider block uppercase">Approved Income</span>
                <span className="text-xl font-display font-extrabold text-stone-950 block mt-0.5">${totalRevenueEstimate} USD</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 flex items-center gap-4 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                <CalendarRange className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] text-stone-400 font-mono tracking-wider block uppercase">Total Inquiries</span>
                <span className="text-xl font-display font-extrabold text-stone-950 block mt-0.5">{totalBookingsCount} items</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 flex items-center gap-4 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                <Percent className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] text-stone-400 font-mono tracking-wider block uppercase">Occupancy Matrix</span>
                <span className="text-xl font-display font-extrabold text-stone-950 block mt-0.5">{occupancyRate}% Rate</span>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200/80 p-5 flex items-center gap-4 shadow-sm">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-800">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <span className="text-[10px] text-stone-400 font-mono tracking-wider block uppercase">Booking approvals</span>
                <span className="text-xl font-display font-extrabold text-stone-950 block mt-0.5">{approvedBookings.length} Approved</span>
              </div>
            </div>

          </div>

          {/* Pending Reservations Inbox queue */}
          <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-6 shadow-sm">
            <h3 className="font-display font-bold text-stone-950 text-sm tracking-wider uppercase flex items-center gap-2">
              🚨 Action Required Booking Inboxes (Pending {pendingBookings.length})
            </h3>

            {pendingBookings.length === 0 ? (
              <p className="text-xs text-stone-400 font-light italic py-4 text-center">
                Review complete! No guest inquiries are awaiting validation. Perfect!
              </p>
            ) : (
              <div className="divide-y divide-stone-100 flex flex-col">
                {pendingBookings.map((pb) => (
                  <div id={`summary-pending-row-${pb.id}`} key={pb.id} className="py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <strong className="text-sm font-bold text-stone-900">{pb.name}</strong>
                        <span className="font-mono text-[9px] uppercase font-bold text-amber-800 bg-amber-150 px-2 py-0.5 rounded-md border border-amber-200">
                          {pb.roomTitle}
                        </span>
                      </div>
                      <div className="text-xs text-stone-500 font-light">
                        <span>Mail: {pb.email} | Dates: <strong>{pb.checkIn} to {pb.checkOut}</strong></span>
                      </div>
                      {pb.specialRequests && <p className="text-[10px] text-stone-400 italic">"Req: {pb.specialRequests}"</p>}
                    </div>

                    <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                      <button
                        id={`btn-approve-pb-${pb.id}`}
                        onClick={() => handleBookingStatusChange(pb.id, 'approved')}
                        disabled={actionLoading}
                        className="rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-3.5 py-2 flex items-center gap-1 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" /> Approve Stay
                      </button>
                      <button
                        id={`btn-reject-pb-${pb.id}`}
                        onClick={() => handleBookingStatusChange(pb.id, 'rejected')}
                        disabled={actionLoading}
                        className="rounded-lg border border-red-200 hover:bg-red-50 text-red-800 font-bold text-xs px-3.5 py-2 flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* --- TAB VIEW 2: MANAGE BOOKINGS CATALOG --- */}
      {activeTab === 'bookings' && (
        <div className="bg-white rounded-2xl border border-stone-200 p-6 space-y-6 shadow-sm overflow-x-auto">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <h3 className="font-display font-bold text-stone-900 text-sm tracking-wider uppercase">
              Reservations History Register ({bookings.length})
            </h3>
          </div>

          {bookings.length === 0 ? (
            <p className="text-xs text-stone-400 italic text-center py-8">
              No reservation bookings placed yet. Check-ins are visible here as soon as guests inquire!
            </p>
          ) : (
            <table className="w-full text-left text-xs border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-stone-500 uppercase font-mono text-[9px] tracking-wider">
                  <th className="py-3 px-4">Ref ID</th>
                  <th className="py-3 px-4">Guest Details</th>
                  <th className="py-3 px-4">Suite</th>
                  <th className="py-3 px-4">Stay Cohort</th>
                  <th className="py-3 px-4">Revenue</th>
                  <th className="py-3 px-4">State Status</th>
                  <th className="py-3 px-4 text-right">Admin Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-150">
                {bookings.map((b) => (
                  <tr id={`table-booking-row-${b.id}`} key={b.id} className="hover:bg-stone-50/50">
                    <td className="py-4 px-4 font-mono font-bold text-amber-800 uppercase text-[10px]">{b.id}</td>
                    <td className="py-4 px-4">
                      <div className="font-semibold text-stone-900">{b.name}</div>
                      <div className="text-[10px] text-stone-400 font-mono tracking-tight">{b.email} | {b.phone}</div>
                    </td>
                    <td className="py-4 px-4 font-medium text-stone-700">{b.roomTitle}</td>
                    <td className="py-4 px-4 font-mono text-stone-500">
                      <div>{b.checkIn} to {b.checkOut}</div>
                      <div className="text-[9px] text-stone-400 uppercase">({b.guests} Guests)</div>
                    </td>
                    <td className="py-4 px-4 font-bold text-stone-850 font-display">${b.totalPrice}</td>
                    <td className="py-4 px-4">
                      <span className={`rounded-full px-2.5 py-1 text-[9px] font-mono uppercase font-bold tracking-tight inline-block ${
                        b.status === 'approved' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' :
                        b.status === 'completed' ? 'bg-blue-50 text-blue-800 border border-blue-200' :
                        b.status === 'rejected' ? 'bg-stone-100 text-stone-400 border border-stone-200' :
                        'bg-yellow-50 text-yellow-800 border border-yellow-200 animate-pulse'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        
                        {/* Approve buttons */}
                        {b.status === 'pending' && (
                          <button
                            id={`row-btn-approve-${b.id}`}
                            onClick={() => handleBookingStatusChange(b.id, 'approved')}
                            className="bg-emerald-800 text-white rounded-lg px-2 py-1 text-[10px] hover:bg-emerald-900 font-bold transition-colors cursor-pointer"
                            title="Confirm reservation availability"
                          >
                            Approve
                          </button>
                        )}

                        {/* Complete buttons */}
                        {b.status === 'approved' && (
                          <button
                            id={`row-btn-complete-${b.id}`}
                            onClick={() => handleBookingStatusChange(b.id, 'completed')}
                            className="bg-blue-800 text-white rounded-lg px-2 py-1 text-[10px] hover:bg-blue-900 font-bold transition-colors cursor-pointer"
                            title="Mark customer stay finished"
                          >
                            Mark Completed
                          </button>
                        )}

                        {/* Delete trigger */}
                        <button
                          id={`row-btn-delete-${b.id}`}
                          onClick={() => handleBookingDelete(b.id)}
                          className="text-stone-400 hover:text-red-700 p-1.5 rounded-lg hover:bg-stone-100 cursor-pointer"
                          title="Eliminate receipt"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* --- TAB VIEW 3: MANAGE SUITES, PRICES & DATE BLOCKINGS --- */}
      {activeTab === 'rooms' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Add / edit Room panel */}
          <div className="lg:col-span-4 bg-white rounded-2xl border border-stone-250/70 p-6 space-y-5 shadow-sm">
            <h3 className="font-display font-extrabold text-stone-900 text-sm tracking-wider uppercase border-b border-stone-100 pb-2.5 flex items-center gap-2">
              <PlusCircle className="h-4.5 w-4.5 text-amber-800" />
              {editingRoomId ? "Modify Suite details" : "Register New Suite"}
            </h3>

            <form onSubmit={handleSaveRoom} className="space-y-4">
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono">Suite Title</label>
                <input
                  id="admin-form-roomtitle"
                  type="text"
                  required
                  value={roomFormTitle}
                  onChange={(e) => setRoomFormTitle(e.target.value)}
                  placeholder="e.g. Sunset Firepit Observatory"
                  className="w-full rounded-xl bg-stone-50 border border-stone-200 px-3.5 py-2.5 text-xs text-stone-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[10px] text-stone-400 uppercase tracking-widest font-mono">Price / night</label>
                  <input
                    id="admin-form-roomprice"
                    type="number"
                    required
                    value={roomFormPrice}
                    onChange={(e) => setRoomFormPrice(Number(e.target.value))}
                    className="w-full rounded-xl bg-stone-50 border border-stone-200 px-3.5 py-2.5 text-xs text-stone-800 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[10px] text-stone-400 uppercase tracking-widest font-mono">Max Guests</label>
                  <select
                    id="admin-form-capacity"
                    value={roomFormCapacity}
                    onChange={(e) => setRoomFormCapacity(Number(e.target.value))}
                    className="w-full rounded-xl bg-stone-50 border border-stone-200 px-3.5 py-2.5 text-xs text-stone-800 focus:bg-white focus:outline-none"
                  >
                    <option value="1">1 Guest</option>
                    <option value="2">2 Guests</option>
                    <option value="3">3 Guests Max</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[10px] text-stone-400 uppercase tracking-widest font-mono">Spacial dimension</label>
                  <input
                    id="admin-form-size"
                    type="text"
                    required
                    value={roomFormSize}
                    onChange={(e) => setRoomFormSize(e.target.value)}
                    placeholder="45 m²"
                    className="w-full rounded-xl bg-stone-50 border border-stone-200 px-3.5 py-2.5 text-xs text-stone-800 focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-[10px] text-stone-400 uppercase tracking-widest font-mono">Scenic view</label>
                  <input
                    id="admin-form-view"
                    type="text"
                    required
                    value={roomFormView}
                    onChange={(e) => setRoomFormView(e.target.value)}
                    placeholder="Forest Vista"
                    className="w-full rounded-xl bg-stone-50 border border-stone-200 px-3.5 py-2.5 text-xs text-stone-800 focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono">Facilities / Amenities (comma separated)</label>
                <input
                  id="admin-form-amenities"
                  type="text"
                  required
                  value={roomFormAmenities}
                  onChange={(e) => setRoomFormAmenities(e.target.value)}
                  placeholder="WiFi, Private terrace, fireplace"
                  className="w-full rounded-xl bg-stone-50 border border-stone-200 px-3.5 py-2.5 text-xs text-stone-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono">Primary cover Image url</label>
                <input
                  id="admin-form-img"
                  type="text"
                  required
                  value={roomFormImage}
                  onChange={(e) => setRoomFormImage(e.target.value)}
                  className="w-full rounded-xl bg-stone-50 border border-stone-200 px-3.5 py-2.5 text-xs text-stone-800 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono">Story / Description text</label>
                <textarea
                  id="admin-form-desc"
                  required
                  rows={4}
                  value={roomFormDesc}
                  onChange={(e) => setRoomFormDesc(e.target.value)}
                  placeholder="Detail story values in pine woods..."
                  className="w-full rounded-xl bg-stone-50 border border-stone-200 px-3.5 py-2.5 text-xs text-stone-800 focus:bg-white focus:outline-none resize-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                {editingRoomId && (
                  <button
                    id="btn-form-cancel"
                    type="button"
                    onClick={() => {
                      setEditingRoomId(null);
                      setIsAddingRoom(false);
                      setRoomFormTitle('');
                      setRoomFormDesc('');
                    }}
                    className="rounded-xl border border-stone-250 px-4 py-2 text-xs font-semibold hover:bg-stone-50"
                  >
                    Cancel
                  </button>
                )}
                <button
                  id="btn-form-submit"
                  type="submit"
                  className="flex-1 rounded-xl bg-amber-805 bg-amber-800 text-white font-bold text-xs py-2.5 shadow active:scale-95 transition-all text-center cursor-pointer"
                >
                  {editingRoomId ? "Apply Modifications" : "Seals New lodging"}
                </button>
              </div>

            </form>
          </div>

          {/* Rooms showcase grid card listings */}
          <div className="lg:col-span-8 space-y-6">
            <h3 className="font-display font-bold text-stone-900 text-sm tracking-wider uppercase">
              Registered Homestay Suite Assets ({rooms.length})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {rooms.map((r) => (
                <div id={`admin-room-card-${r.id}`} key={r.id} className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-sm space-y-4 flex flex-col justify-between">
                  <div className="space-y-2.5 text-stone-700">
                    <img src={r.images[0]} alt={r.title} className="rounded-xl h-40 w-full object-cover" />
                    <div className="flex items-center justify-between">
                      <h4 className="font-display text-base font-bold text-stone-900 leading-tight">{r.title}</h4>
                      <strong className="text-sm font-extrabold text-amber-850 font-display shrink-0 ml-4">${r.price}/night</strong>
                    </div>
                    <p className="text-stone-500 text-[11px] leading-relaxed line-clamp-2">{r.description}</p>
                    <div className="flex flex-wrap gap-1">
                      {r.amenities.map((a, idx) => (
                        <span key={idx} className="rounded-md bg-stone-100 px-1.5 py-0.5 text-[9px] text-stone-500 font-mono italic">{a}</span>
                      ))}
                    </div>
                  </div>

                  {/* Actions buttons */}
                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2.5">
                    <button
                      id={`btn-load-block-${r.id}`}
                      onClick={() => {
                        setBlockingRoomId(r.id);
                        setBlockingDatesInput('');
                      }}
                      className="rounded-lg bg-stone-100/90 text-stone-700 hover:bg-stone-150 px-2.5 py-1.5 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <CalendarDays className="h-3.5 w-3.5 text-amber-800" /> Date Blocks
                    </button>
                    
                    <div className="flex items-center gap-2">
                      <button
                        id={`btn-edit-room-${r.id}`}
                        onClick={() => handleEditRoomInit(r)}
                        className="text-stone-400 hover:text-stone-800 p-1.5 hover:bg-stone-50 rounded"
                        title="Edit specifications"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        id={`btn-del-room-${r.id}`}
                        onClick={() => handleDeleteRoom(r.id)}
                        className="text-stone-400 hover:text-red-700 p-1.5 hover:bg-stone-50 rounded"
                        title="Delete asset room"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* BLOCK DATES PANEL MODAL OR SUB-BOX */}
            {blockingRoomId && (
              <div id="date-blocking-box" className="bg-stone-950 text-white rounded-2xl p-6 space-y-5 shadow-lg border border-stone-850 animate-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                  <div>
                    <h4 className="font-display font-extrabold text-sm uppercase tracking-wide text-amber-400">
                      Private Schedule Blocking Interface
                    </h4>
                    <p className="text-[10px] text-stone-400 mt-0.5 font-mono">
                      Restricting calendars for Suite ID: {blockingRoomId}
                    </p>
                  </div>
                  <button
                    id="btn-close-block"
                    onClick={() => setBlockingRoomId(null)}
                    className="text-stone-400 hover:text-white rounded p-1 hover:bg-stone-850 cursor-pointer"
                  >
                    Close blocks
                  </button>
                </div>

                <form onSubmit={handleSaveBlockedDates} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                  <div className="sm:col-span-2 space-y-1.5">
                    <label className="text-[10px] font-bold text-stone-400 uppercase tracking-wide">
                      Add Blocked Dates (format: YYYY-MM-DD, comma separated)
                    </label>
                    <input
                      id="block-dates-input"
                      type="text"
                      required
                      placeholder="e.g. 2026-06-25, 2026-06-26, 2026-07-04"
                      value={blockingDatesInput}
                      onChange={(e) => setBlockingDatesInput(e.target.value)}
                      className="w-full rounded-xl bg-stone-900 border border-stone-800 px-4 py-3 text-xs text-white placeholder-stone-600 focus:outline-none focus:border-amber-600"
                    />
                  </div>
                  <button
                    id="btn-block-submit"
                    type="submit"
                    className="w-full rounded-xl bg-amber-700 hover:bg-amber-800 py-3 text-xs font-bold text-white transition-colors cursor-pointer text-center h-[42px]"
                  >
                    Confirm Blocks
                  </button>
                </form>

                <div className="space-y-2.5">
                  <span className="text-[10px] text-stone-400 font-mono uppercase block">Active locked blocked dates list:</span>
                  {blockedDatesList.length === 0 ? (
                    <p className="text-[11px] text-stone-500 italic font-mono">No dates locked manually. Room calendars are open to public.</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {blockedDatesList.map((dt) => (
                        <span 
                          key={dt} 
                          className="bg-stone-900 border border-stone-800 rounded-lg px-2.5 py-1 text-[10px] font-mono text-stone-300 flex items-center gap-1.5"
                        >
                          {dt}
                          <button
                            id={`unblock-btn-${dt}`}
                            onClick={() => handleRemoveBlockedDate(dt)}
                            className="hover:text-red-500 font-bold shrink-0 cursor-pointer"
                            title="Remove date seal block"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            )}

          </div>

        </div>
      )}

      {/* --- TAB VIEW 4: PHOTOMANAGER PHOTOBOOK --- */}
      {activeTab === 'gallery' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          <form onSubmit={handleAddGalleryImage} className="lg:col-span-4 bg-white rounded-2xl border border-stone-250/70 p-6 space-y-4 shadow-sm">
            <h3 className="font-display font-extrabold text-stone-950 text-sm tracking-wider uppercase border-b border-stone-100 pb-2.5">
              Add Photo to Photobook
            </h3>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono">Image Title / Caption</label>
              <input
                id="g-form-title"
                type="text"
                required
                value={gFormTitle}
                onChange={(e) => setGFormTitle(e.target.value)}
                placeholder="e.g. Garden bonfire trail"
                className="w-full rounded-xl bg-stone-50 border border-stone-100 border px-3.5 py-2.5 text-xs text-stone-850 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono">Secretion Category</label>
              <select
                id="g-form-cat"
                value={gFormCategory}
                onChange={(e) => setGFormCategory(e.target.value as any)}
                className="w-full rounded-xl bg-stone-50 border border-stone-100 border px-3.5 py-2.5 text-xs text-stone-850 focus:bg-white focus:outline-none"
              >
                <option value="rooms">Suites & Cottages</option>
                <option value="exterior">Exterior Chalet</option>
                <option value="interior">Fireside Interior</option>
                <option value="garden">Botanical Paths</option>
                <option value="attractions">Near Lakes & Hike Trails</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono">Image Resource URL</label>
              <input
                id="g-form-url"
                type="text"
                required
                value={gFormImage}
                onChange={(e) => setGFormImage(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full rounded-xl bg-stone-50 border border-stone-150 border px-3.5 py-2.5 text-xs text-stone-850 focus:bg-white focus:outline-none"
              />
            </div>

            <button
              id="btn-sub-photo"
              type="submit"
              className="w-full rounded-xl bg-amber-800 hover:bg-amber-900 text-white font-semibold text-xs py-2.5 transition-colors cursor-pointer text-center"
            >
              Upload Photo
            </button>

          </form>

          {/* Gallery photodetals collection */}
          <div className="lg:col-span-8 bg-white border border-stone-200 rounded-2xl p-6 shadow-sm space-y-6">
            <h3 className="font-display font-bold text-stone-900 text-sm tracking-wider uppercase">
              Existing Photobook Index ({gallery.length})
            </h3>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {gallery.map((g) => (
                <div id={`admin-g-card-${g.id}`} key={g.id} className="group relative rounded-xl overflow-hidden border border-stone-150 aspect-[4/3] bg-stone-100 flex flex-col justify-end">
                  <img src={g.image} alt={g.title} className="absolute inset-0 w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-stone-950/60 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                  
                  {/* Overlay text actions */}
                  <div className="relative z-10 p-3 opacity-0 group-hover:opacity-100 transition-opacity text-white flex flex-col justify-between h-full">
                    <span className="font-mono text-[8px] uppercase tracking-wider bg-amber-950 px-1.5 py-0.5 rounded text-amber-200 self-start">
                      {g.category}
                    </span>
                    
                    <div className="flex items-center justify-between gap-2.5">
                      <span className="text-[10px] font-medium leading-tight truncate">{g.title}</span>
                      <button
                        id={`btn-del-img-${g.id}`}
                        onClick={() => handleDeleteGalleryImage(g.id)}
                        className="text-stone-300 hover:text-red-500 rounded p-1 cursor-pointer shrink-0"
                        title="Delete photo"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* --- TAB VIEW 5: TESTIMONIALS MODERATION QUEUE --- */}
      {activeTab === 'reviews' && (
        <div className="bg-white border border-stone-200 p-6 rounded-2xl space-y-6 shadow-sm">
          <h3 className="font-display font-bold text-stone-900 text-sm tracking-wider uppercase">
            Guest Book Moderation Stack ({reviews.length})
          </h3>

          <div className="divide-y divide-stone-150 border-y border-stone-100 flex flex-col">
            {reviews.map((r) => (
              <div id={`moderation-review-${r.id}`} key={r.id} className="py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-[70%]">
                  <div className="flex items-center gap-2">
                    <strong className="text-sm text-stone-900">{r.name}</strong>
                    <span className={`rounded px-1.5 py-0.5 text-[8px] font-bold font-mono uppercase tracking-widest ${
                      r.approved ? 'bg-emerald-100 text-emerald-800' : 'bg-orange-100 text-orange-950 animate-pulse'
                    }`}>
                      {r.approved ? 'Approved' : 'Pending queue'}
                    </span>
                  </div>
                  
                  <div className="flex gap-0.5 text-amber-500">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? 'fill-amber-500 text-amber-500' : 'text-stone-300'}`} />
                    ))}
                  </div>

                  <p className="text-stone-600 text-xs italic font-light">"{r.comment}"</p>
                </div>

                <div className="flex items-center gap-2">
                  {!r.approved && (
                    <button
                      id={`btn-arg-approve-${r.id}`}
                      onClick={() => handleApproveReview(r.id)}
                      className="rounded-lg bg-emerald-700 hover:bg-emerald-850 text-white font-bold text-[10px] px-3 py-1.5 transition-colors cursor-pointer"
                    >
                      Verify & Publish
                    </button>
                  )}
                  <button
                    id={`btn-arg-del-${r.id}`}
                    onClick={() => handleDeleteReview(r.id)}
                    className="border border-red-200 text-red-700 hover:bg-red-50 rounded-lg font-semibold text-[10px] px-3 py-1.5 cursor-pointer"
                  >
                    Delete comments
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
