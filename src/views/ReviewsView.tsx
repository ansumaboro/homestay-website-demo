/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Review } from '../types';
import { apiService } from '../apiService';
import { Star, MessageSquarePlus, CheckCircle2, User, HelpCircle, ShieldAlert } from 'lucide-react';

interface ReviewsViewProps {
  reviews: Review[];
  onReviewSubmitted: (newReview: Review) => void;
}

export default function ReviewsView({ reviews, onReviewSubmitted }: ReviewsViewProps) {
  const [name, setName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Calculate metrics
  const count = reviews.length;
  const averageRating = count > 0 
    ? Number((reviews.reduce((acc, r) => acc + r.rating, 0) / count).toFixed(1)) 
    : 5;

  const ratingCounts = [5, 4, 3, 2, 1].map((star) => {
    const starCount = reviews.filter(r => r.rating === star).length;
    const percentage = count > 0 ? (starCount / count) * 100 : 0;
    return { star, starCount, percentage };
  });

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !comment || loading) return;
    setLoading(true);

    try {
      const payload = { name, rating, comment };
      const newReview = await apiService.createReview(payload);
      onReviewSubmitted(newReview);
      setSuccess(true);
      setName('');
      setComment('');
      setRating(5);
      setTimeout(() => setSuccess(false), 8000);
    } catch (error) {
      console.error("Failed to submit guest review", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div id="reviews-view-container" className="mx-auto max-w-7xl px-6 py-12 animate-in fade-in duration-300">
      
      {/* Page Title */}
      <div className="border-b border-stone-200/80 pb-8 mb-12 text-center md:text-left">
        <span className="font-mono text-xs uppercase tracking-widest text-amber-800 font-bold block">The Guest Book</span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-stone-900 mt-1">Shared Journeys & Testimonials</h1>
        <p className="text-stone-500 text-sm font-light mt-1 max-w-2xl">
          Observe certified traveler opinions and memory summaries left in Peak District. New guest thoughts can be placed below and are approved on Moderation checks.
        </p>
      </div>

      {/* 1. METRICS STATISTICS GRID */}
      <div id="reviews-analytics-head" className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center bg-stone-50 border border-stone-200/60 rounded-3xl p-6 sm:p-8 mb-12 shadow-sm">
        
        {/* Big Average Circle */}
        <div className="md:col-span-4 text-center border-b md:border-b-0 md:border-r border-stone-200/80 pb-6 md:pb-0">
          <span className="text-[10px] text-stone-400 font-mono block uppercase mb-1">Average guest rating</span>
          <div className="text-5xl font-display font-extrabold text-stone-900 mb-1 leading-none">{averageRating}</div>
          <div className="flex items-center justify-center gap-0.5 text-amber-500 mb-2">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className={`h-4.5 w-4.5 ${i < Math.round(averageRating) ? 'fill-amber-500 text-amber-500' : 'text-stone-300'}`} />
            ))}
          </div>
          <p className="text-xs text-stone-500 font-light font-mono">Based on {count} verified journals</p>
        </div>

        {/* Individual Progress bars */}
        <div className="md:col-span-8 flex flex-col gap-2.5">
          {ratingCounts.map((rc) => (
            <div key={rc.star} className="flex items-center gap-3 text-xs text-stone-600 font-mono">
              <span className="w-12 shrink-0">{rc.star} Star</span>
              <div className="flex-1 h-2 rounded-full bg-stone-200/80 overflow-hidden">
                <div className="bg-amber-800 h-full rounded-full transition-all duration-1000" style={{ width: `${rc.percentage}%` }} />
              </div>
              <span className="w-8 shrink-0 text-right text-stone-400">({rc.starCount})</span>
            </div>
          ))}
        </div>

      </div>

      {/* 2. MAIN LAYOUT GRID (LEFT LIST, RIGHT FORM Submit) */}
      <div id="reviews-layout-grid" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        
        {/* Approved Reviews List */}
        <div id="reviews-list-col" className="lg:col-span-7 space-y-6">
          <h3 className="font-display font-bold text-stone-900 text-sm tracking-wider uppercase flex items-center gap-2">
            Verified Testimonials Catalog ({count})
          </h3>

          {reviews.length === 0 ? (
            <p className="text-stone-500 text-sm font-light italic text-center py-12">
              No testimonials published in the public Guest Book yet. Be the very first helper!
            </p>
          ) : (
            <div className="space-y-6">
              {reviews.map((r) => (
                <div 
                  id={`review-card-${r.id}`}
                  key={r.id} 
                  className="bg-white rounded-2xl border border-stone-200/70 p-5 space-y-3 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex items-center justify-between border-b border-stone-100 pb-2.5">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600">
                        <User className="h-4 w-4" />
                      </div>
                      <div>
                        <strong className="text-sm text-stone-900 font-bold block">{r.name}</strong>
                        <span className="text-[9px] text-stone-400 font-mono block">Stayed {r.createdAt}</span>
                      </div>
                    </div>

                    <div className="flex gap-0.5 text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`h-3.5 w-3.5 ${i < r.rating ? 'fill-amber-500 text-amber-500' : 'text-stone-200'}`} />
                      ))}
                    </div>
                  </div>

                  <p className="text-stone-600 text-xs sm:text-sm leading-relaxed font-light">
                    "{r.comment}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Review Column */}
        <div id="new-review-form-col" className="lg:col-span-5">
          <form onSubmit={handleReviewSubmit} className="bg-stone-50 border border-stone-200/50 p-6 sm:p-8 rounded-2xl space-y-5 shadow-sm">
            <h3 className="font-display text-lg font-bold text-stone-900 border-b border-stone-200/50 pb-3 flex items-center gap-2">
              <MessageSquarePlus className="h-5 w-5 text-amber-800" />
              Write in Guest Book
            </h3>

            {success && (
              <div id="review-success" className="rounded-xl bg-orange-50 border border-orange-200 p-4 text-orange-950 text-xs font-medium space-y-1">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-orange-700 shrink-0" />
                  <span className="font-bold">Review Submitted for Moderation</span>
                </div>
                <p className="font-light leading-relaxed text-stone-600">
                  Your lovely testimonial has been stored. To preserve authenticity and avoid spam, host David will approve this in the admin board before publication!
                </p>
              </div>
            )}

            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wide">Your Public Name</label>
              <input
                id="review-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Eleanor Vance"
                className="w-full rounded-xl bg-white border border-stone-200 px-4 py-3 text-xs text-stone-800 focus:border-amber-850 focus:outline-none"
              />
            </div>

            {/* Rating Stars Select */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wide">Overall Rating</label>
              <div className="flex items-center gap-1.5 pt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    id={`star-select-${star}`}
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="p-1 focus:outline-none cursor-pointer"
                  >
                    <Star className={`h-7 w-7 transition-all ${star <= rating ? 'fill-amber-500 text-amber-500 scale-105' : 'text-stone-300 hover:scale-102'}`} />
                  </button>
                ))}
              </div>
            </div>

            {/* Comment */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-500 uppercase tracking-wide">Your Shared Comments</label>
              <textarea
                id="review-comment"
                required
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Detail cozy highlights, fireside lounges, stargazing sky ceilings or organic herbal plucks!..."
                className="w-full rounded-xl bg-white border border-stone-200 px-4 py-3 text-xs text-stone-800 focus:border-amber-850 focus:outline-none resize-none font-light"
              />
            </div>

            {/* Submit */}
            <button
              id="btn-sub-review"
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-amber-800 py-3.5 text-center text-xs font-bold text-white hover:bg-amber-900 shadow transition-all active:scale-95 cursor-pointer disabled:bg-stone-200"
            >
              {loading ? "Recording review..." : "Publish to Review Queue"}
            </button>

            {/* Privacy moderation hint */}
            <p className="flex items-start gap-1.5 text-[10px] text-stone-400 font-mono uppercase leading-tight leading-normal">
              <ShieldAlert className="h-3.5 w-3.5 text-amber-850 shrink-0" />
              <span>Host Moderation complies strictly with slow-tourism trust standards. All testimonials are approved within an hour.</span>
            </p>

          </form>
        </div>

      </div>

    </div>
  );
}
