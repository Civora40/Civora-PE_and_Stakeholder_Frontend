'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Star, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  SectionCard,
  EmptyState,
  formatWatDate,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function BuyerReviewsPage() {
  const { orders, reviews, vendors, currentUser, submitVendorReview } = useMarketplace();
  const eligibleOrders = orders.filter((o) => o.eligibleForReview && !o.reviewSubmitted);

  const [selectedOrderId, setSelectedOrderId] = useState<string>(eligibleOrders[0]?.id || '');
  const [qualityScore, setQualityScore] = useState(5);
  const [speedScore, setSpeedScore] = useState(5);
  const [communicationScore, setCommunicationScore] = useState(5);
  const [comment, setComment] = useState('');
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const order = eligibleOrders.find((o) => o.id === selectedOrderId) || eligibleOrders[0];
    if (!order || !comment.trim()) return;
    submitVendorReview({
      orderId: order.id,
      orderNumber: order.orderNumber,
      vendorId: order.vendorId,
      buyerName: currentUser.name,
      qualityScore,
      speedScore,
      communicationScore,
      comment: comment.trim(),
    });
    setComment('');
    setFeedback(`Verified review submitted for ${order.vendorName} (${order.orderNumber}).`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Overview', href: '/buyer' }, { label: 'My Reviews' }]}
        title="My reviews"
        subtitle="Verified reviews are unlocked strictly for completed orders where site receipt has been confirmed."
      />

      {feedback && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {feedback}
        </div>
      )}

      {eligibleOrders.length > 0 && (
        <SectionCard
          title="Eligible completed orders awaiting review"
          subtitle="One verified review per completed order."
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="review-order" className="block text-xs font-semibold text-[#001237] mb-1.5">
                Completed Order
              </label>
              <select
                id="review-order"
                value={selectedOrderId || eligibleOrders[0]?.id}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237]"
              >
                {eligibleOrders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.orderNumber} — {o.vendorName} ({o.itemsSummary})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { label: 'Material Quality (1–5)', val: qualityScore, set: setQualityScore },
                { label: 'Delivery Timeliness (1–5)', val: speedScore, set: setSpeedScore },
                { label: 'Communication (1–5)', val: communicationScore, set: setCommunicationScore },
              ].map((m) => (
                <div key={m.label}>
                  <label className="block text-xs font-semibold text-[#001237] mb-1">
                    {m.label}
                  </label>
                  <select
                    value={m.val}
                    onChange={(e) => m.set(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl"
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>
                        {n} / 5
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            <div>
              <label htmlFor="review-comment" className="block text-xs font-semibold text-[#001237] mb-1.5">
                Verified feedback
              </label>
              <textarea
                id="review-comment"
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Describe packaging integrity, weight accuracy, and delivery punctuality..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237]"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
            >
              Submit Verified Review
            </button>
          </form>
        </SectionCard>
      )}

      <SectionCard title="Submitted review history" subtitle="Moderation status is tracked transparently.">
        {reviews.length === 0 ? (
          <EmptyState
            icon={<Star className="w-6 h-6" />}
            title="No reviews submitted yet"
            description="Complete an order and confirm receipt to leave verified feedback."
            primaryAction={
              <Link href="/buyer/orders" className="px-4 py-2 rounded-xl bg-[#001237] text-white text-xs font-bold">
                View Orders
              </Link>
            }
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {reviews.map((rev) => {
              const vendor = vendors.find((v) => v.id === rev.vendorId);
              return (
                <div key={rev.id} className="py-4 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#001237]">
                        {vendor?.name || rev.vendorId}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">{rev.orderNumber}</span>
                      <StatusBadge
                        label={rev.moderationStatus.replace('_', ' ')}
                        tone={rev.moderationStatus === 'published' ? 'success' : 'warning'}
                      />
                    </div>
                    <span className="text-[11px] text-slate-400">{formatWatDate(rev.createdAt)}</span>
                  </div>
                  <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#001237]">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#4FAAA7]" /> Quality: {rev.qualityScore}/5
                    </span>
                    <span>Speed: {rev.speedScore}/5</span>
                    <span>Communication: {rev.communicationScore}/5</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{rev.comment}</p>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>
    </div>
  );
}
