/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string;
  role: 'admin' | 'guest';
}

export interface Room {
  id: string;
  title: string;
  description: string;
  images: string[];
  amenities: string[];
  price: number;
  capacity: number;
  size: string;
  view: string;
  rating?: number;
}

export interface Booking {
  id: string;
  name: string;
  email: string;
  phone: string;
  roomId: string;
  roomTitle: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  guests: number;
  status: 'pending' | 'approved' | 'rejected' | 'completed';
  specialRequests?: string;
  totalPrice: number;
  createdAt?: string;
}

export interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  approved: boolean;
  createdAt: string;
}

export interface GalleryImage {
  id: string;
  image: string;
  category: 'rooms' | 'exterior' | 'interior' | 'garden' | 'attractions';
  title: string;
}

export interface WeatherData {
  temp: number;
  condition: string;
  icon: string;
  humidity: number;
  windSpeed: number;
}
