/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Room, Booking, Review, GalleryImage } from './types';

// Central Service layer to interact with server API
const API_BASE = '/api';

function getAdminToken(): string | null {
  return localStorage.getItem('admin_token');
}

export const apiService = {
  // Auth
  async login(email: string, password: string) {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    if (!res.ok) {
      const errData = await res.json();
      throw new Error(errData.error || 'Login failed');
    }
    return res.json();
  },

  // Rooms
  async getRooms(): Promise<Room[]> {
    const res = await fetch(`${API_BASE}/rooms`);
    if (!res.ok) throw new Error('Failed to fetch rooms');
    return res.json();
  },

  async addRoom(room: Omit<Room, 'id'>): Promise<Room> {
    const token = getAdminToken();
    const res = await fetch(`${API_BASE}/rooms`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(room)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to add room');
    }
    return res.json();
  },

  async updateRoom(id: string, room: Partial<Room>): Promise<Room> {
    const token = getAdminToken();
    const res = await fetch(`${API_BASE}/rooms/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(room)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update room');
    }
    return res.json();
  },

  async deleteRoom(id: string): Promise<Room> {
    const token = getAdminToken();
    const res = await fetch(`${API_BASE}/rooms/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to delete room');
    }
    return res.json();
  },

  async getBlockedDates(roomId: string): Promise<string[]> {
    const res = await fetch(`${API_BASE}/rooms/${roomId}/blocked`);
    if (!res.ok) throw new Error('Failed to fetch blocked dates');
    return res.json();
  },

  async updateBlockedDates(roomId: string, dates: string[]): Promise<{ success: boolean; dates: string[] }> {
    const token = getAdminToken();
    const res = await fetch(`${API_BASE}/rooms/${roomId}/blocked`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ dates })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update blocked dates');
    }
    return res.json();
  },

  // Bookings
  async getBookings(email?: string): Promise<Booking[]> {
    const url = email ? `${API_BASE}/bookings?email=${encodeURIComponent(email)}` : `${API_BASE}/bookings`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch bookings');
    return res.json();
  },

  async createBooking(booking: Omit<Booking, 'id' | 'status' | 'totalPrice'>): Promise<Booking> {
    const res = await fetch(`${API_BASE}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(booking)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Booking request rejected');
    }
    return res.json();
  },

  async updateBookingStatus(id: string, status: Booking['status']): Promise<Booking> {
    const token = getAdminToken();
    const res = await fetch(`${API_BASE}/bookings/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update booking status');
    }
    return res.json();
  },

  async deleteBooking(id: string): Promise<Booking> {
    const token = getAdminToken();
    const res = await fetch(`${API_BASE}/bookings/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to delete booking');
    }
    return res.json();
  },

  // Reviews
  async getReviews(adminView: boolean = false): Promise<Review[]> {
    const res = await fetch(`${API_BASE}/reviews?adminView=${adminView}`);
    if (!res.ok) throw new Error('Failed to fetch reviews');
    return res.json();
  },

  async createReview(review: Omit<Review, 'id' | 'approved' | 'createdAt'>): Promise<Review> {
    const res = await fetch(`${API_BASE}/reviews`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(review)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to submit review');
    }
    return res.json();
  },

  async approveReview(id: string): Promise<Review> {
    const token = getAdminToken();
    const res = await fetch(`${API_BASE}/reviews/${id}/approve`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to approve review');
    }
    return res.json();
  },

  async deleteReview(id: string): Promise<Review> {
    const token = getAdminToken();
    const res = await fetch(`${API_BASE}/reviews/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to delete review');
    }
    return res.json();
  },

  // Gallery
  async getGallery(): Promise<GalleryImage[]> {
    const res = await fetch(`${API_BASE}/gallery`);
    if (!res.ok) throw new Error('Failed to fetch gallery images');
    return res.json();
  },

  async addGalleryImage(image: Omit<GalleryImage, 'id'>): Promise<GalleryImage> {
    const token = getAdminToken();
    const res = await fetch(`${API_BASE}/gallery`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(image)
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to add gallery image');
    }
    return res.json();
  },

  async deleteGalleryImage(id: string): Promise<GalleryImage> {
    const token = getAdminToken();
    const res = await fetch(`${API_BASE}/gallery/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to delete gallery image');
    }
    return res.json();
  },

  // AI Chat Concierge
  async sendAiChat(messages: { role: 'user' | 'assistant'; content: string }[]) {
    const res = await fetch(`${API_BASE}/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages })
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'AI concierge chat failed');
    }
    return res.json();
  }
};
