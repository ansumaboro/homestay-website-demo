/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import WhatsAppButton from './components/WhatsAppButton';
import AiConcierge from './components/AiConcierge';

// Import Views
import HomeView from './views/HomeView';
import RoomsView from './views/RoomsView';
import GalleryView from './views/GalleryView';
import BookingView from './views/BookingView';
import AboutView from './views/AboutView';
import ContactView from './views/ContactView';
import ReviewsView from './views/ReviewsView';
import AdminView from './views/AdminView';

import { Room, Booking, Review, GalleryImage } from './types';
import { apiService } from './apiService';
import { RefreshCw } from 'lucide-react';

export default function App() {
  const [activeView, setActiveView] = useState<string>('home');
  const [prefilledBooking, setPrefilledBooking] = useState<{
    checkIn?: string;
    checkOut?: string;
    roomId?: string;
    guests?: number;
  } | undefined>(undefined);

  // Core synchronized server-side data
  const [rooms, setRooms] = useState<Room[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Admin Auth Status
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  // App initialization loaders
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [roomsRes, galleryRes, reviewsRes] = await Promise.all([
          apiService.getRooms(),
          apiService.getGallery(),
          apiService.getReviews()
        ]);

        setRooms(roomsRes);
        setGallery(galleryRes);
        setReviews(reviewsRes);

        // Check if Admin token exists
        const token = localStorage.getItem('admin_token');
        if (token) {
          setIsAdminLoggedIn(true);
          try {
            const bookingsRes = await apiService.getBookings();
            setBookings(bookingsRes);
          } catch (tokErr) {
            console.error("Failed to fetch bookings using saved token, resetting login status");
            localStorage.removeItem('admin_token');
            setIsAdminLoggedIn(false);
          }
        }
      } catch (err) {
        console.error("Initialization load failed:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // Fetch all bookings (only succeeds if authorized Admin)
  const handleAdminLoginSuccess = async () => {
    setIsAdminLoggedIn(true);
    try {
      const bookingsRes = await apiService.getBookings();
      setBookings(bookingsRes);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAdminLogout = () => {
    localStorage.removeItem('admin_token');
    setIsAdminLoggedIn(false);
    setBookings([]);
    setActiveView('home');
  };

  // Safe navigation between views (resets prefilled data if navigating away from booking)
  const handleNavigate = (view: string, data?: any) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (view === 'booking' && data) {
      setPrefilledBooking(data);
    } else if (view !== 'booking') {
      setPrefilledBooking(undefined);
    }
    setActiveView(view);
  };

  // Safe callback handlers for live child views triggers
  const handleBookingSuccess = (newBooking: Booking) => {
    setBookings((prev) => [...prev, newBooking]);
  };

  const handleReviewSubmitted = (newReview: Review) => {
    setReviews((prev) => [...prev, newReview]);
  };

  if (loading) {
    return (
      <div className="flex h-screen w-screen flex-col items-center justify-center bg-stone-50 text-stone-600 gap-4">
        <RefreshCw className="h-8 w-8 animate-spin text-amber-800" />
        <span className="font-mono text-xs uppercase tracking-widest font-semibold text-stone-500">
          Loading Bella Vista Retreat...
        </span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white text-stone-900 flex flex-col font-sans selection:bg-amber-100 selection:text-amber-900">
      
      {/* Dynamic Navigation Bar Header */}
      <Header 
        activeView={activeView} 
        onNavigate={handleNavigate}
        isAdminLoggedIn={isAdminLoggedIn}
        onLogoutAdmin={handleAdminLogout}
      />

      {/* Main Dynamic View routing switcher */}
      <main className="flex-1">
        {(() => {
          switch (activeView) {
            case 'home':
              return (
                <HomeView 
                  rooms={rooms} 
                  reviews={reviews.filter(r => r.approved)} 
                  onNavigate={handleNavigate} 
                />
              );
            case 'rooms':
              return (
                <RoomsView 
                  rooms={rooms} 
                  selectedRoomId={prefilledBooking?.roomId}
                  onNavigate={handleNavigate} 
                />
              );
            case 'gallery':
              return (
                <GalleryView gallery={gallery} />
              );
            case 'booking':
              return (
                <BookingView 
                  rooms={rooms} 
                  prefilledData={prefilledBooking}
                  onBookingSuccess={handleBookingSuccess}
                />
              );
            case 'about':
              return <AboutView />;
            case 'contact':
              return <ContactView />;
            case 'reviews':
              return (
                <ReviewsView 
                  reviews={reviews.filter(r => r.approved)} 
                  onReviewSubmitted={handleReviewSubmitted}
                />
              );
            case 'admin':
              return (
                <AdminView 
                  rooms={rooms}
                  bookings={bookings}
                  reviews={reviews}
                  gallery={gallery}
                  isAdminLoggedIn={isAdminLoggedIn}
                  onLoginAdminSuccess={handleAdminLoginSuccess}
                  onLogoutAdmin={handleAdminLogout}
                  onUpdateRooms={setRooms}
                  onUpdateBookings={setBookings}
                  onUpdateReviews={setReviews}
                  onUpdateGallery={setGallery}
                />
              );
            default:
              return (
                <HomeView 
                  rooms={rooms} 
                  reviews={reviews.filter(r => r.approved)} 
                  onNavigate={handleNavigate} 
                />
              );
          }
        })()}
      </main>

      {/* Shared visual helper integrations */}
      <WhatsAppButton />
      <AiConcierge />

      {/* Standard Footer */}
      <Footer onNavigate={handleNavigate} />

    </div>
  );
}
