'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileText,
  Star,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { formatNgn } from '@/lib/mock-data/fixtures';
import { StatusBadge, orderStageMeta } from '@/components/ui/StatusBadge';

export default function OrderTrackingDetailPage() {
  const params = useParams<{ id: string }>();
  const {
    orders,
    currentUser,
    confirmOrderDelivery,
    reportOrderException,
    submitVendorReview,
  } = useMarketplace();

  const order = orders.find((o) => o.id === params.id);
  const [qualityScore, setQualityScore] = useState(5);
  const [speedScore, setSpeedScore] = useState(5);
  const [communicationScore, setCommunicationScore] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [exceptionNote, setExceptionNote] = useState('');
  const [showExceptionBox, setShowExceptionBox] = useState(false);

  if (!order) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
        <p className="font-bold text-[#001237]">Order not found</p>
        <Link href="/buyer/orders" className="text-xs font-semibold text-[#3B68DE] hover:underline">
          Back to Orders
        </Link>
      </div>
    );
  }

  const meta = orderStageMeta(order.currentStage);

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    submitVendorReview({
      orderId: order.id,
      orderNumber: order.orderNumber,
      vendorId: order.vendorId,
      buyerName: currentUser.name,
      qualityScore,
      speedScore,
      communicationScore,
      comment: reviewComment.trim(),
    });
    setReviewComment('');
  };

  return (
    <div className="space-y-6">
      <Link href="/buyer/orders" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#001237]">
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </Link>

      {/* Order Summary */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-600">{order.orderNumber}</span>
              <StatusBadge label={meta.label} tone={meta.tone} icon={meta.icon} />
            </div>
            <h1 className="text-2xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]">
              {order.itemsSummary}
            </h1>
            <p className="text-xs text-slate-600">
              Supplier: <Link href={`/vendors/${order.vendorId}`} className="font-bold text-[#3B68DE] hover:underline">{order.vendorName} ({order.vendorCode})</Link> • Progress:{' '}
              <strong>
                {order.deliveredQty} / {order.orderedQty} {order.unitOfMeasure}s delivered
              </strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {order.currentStage !== 'delivered' && (
              <>
                <button
                  type="button"
                  onClick={() => confirmOrderDelivery(order.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 text-white hover:bg-emerald-800"
                >
                  <CheckCircle2 className="w-4 h-4" /> Confirm Full Delivery
                </button>
                <button
                  type="button"
                  onClick={() => setShowExceptionBox((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border border-amber-300 bg-amber-50 text-amber-900"
                >
                  <AlertTriangle className="w-4 h-4" /> Log Exception
                </button>
              </>
            )}
          </div>
        </div>

        {showExceptionBox && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2.5">
            <p className="text-xs font-bold text-amber-950">Log Delivery Exception (Delay, Return, or Dispute)</p>
            <input
              value={exceptionNote}
              onChange={(e) => setExceptionNote(e.target.value)}
              placeholder="Describe issue (e.g., 5 damaged bags on arrival, vehicle delayed in traffic)..."
              className="w-full px-3 py-2 text-xs border border-amber-300 rounded-lg bg-white"
            />
            <div className="flex flex-wrap gap-2">
              {(['delayed', 'returned', 'dispute'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    reportOrderException(
                      order.id,
                      st,
                      exceptionNote.trim() || `Buyer logged ${st} status in preview.`
                    );
                    setExceptionNote('');
                    setShowExceptionBox(false);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#001237] text-white capitalize"
                >
                  Mark as {st}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-2 border-t border-slate-100">
          <div>
            <span className="text-slate-500 block">Delivery Site</span>
            <strong className="text-[#001237]">{order.deliveryAddress.label}</strong>
            <span className="block text-slate-500">{order.deliveryAddress.street}</span>
          </div>
          <div>
            <span className="text-slate-500 block">Planned / Actual Delivery</span>
            <strong className="text-[#001237]">
              Planned: {new Date(order.expectedDeliveryDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'Africa/Lagos' })}
            </strong>
            {order.actualDeliveryDate && (
              <span className="block text-emerald-700 font-semibold">
                Actual: {new Date(order.actualDeliveryDate).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lagos' })}
              </span>
            )}
          </div>
          <div>
            <span className="text-slate-500 block">Confirmed Landed Total</span>
            <strong className="text-base text-[#001237]">{formatNgn(order.confirmedTotalNgn)}</strong>
            <span className="block text-slate-500">Includes {formatNgn(order.shippingNgn)} shipping</span>
          </div>
        </div>
      </section>

      {/* Timestamped Status Timeline + Documents */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h2 className="text-base font-bold text-[#001237]">Timestamped Fulfilment Timeline</h2>
          <ol className="space-y-4 border-l-2 border-slate-200 ml-2 pl-5">
            {order.timeline.map((ev) => (
              <li key={ev.id} className="relative">
                <span
                  className={`w-3.5 h-3.5 rounded-full absolute -left-[27px] top-1 border-2 border-white ${
                    ev.status === 'completed'
                      ? 'bg-emerald-600'
                      : ev.status === 'current'
                        ? 'bg-[#3B68DE]'
                        : ev.status === 'exception'
                          ? 'bg-rose-600'
                          : 'bg-slate-300'
                  }`}
                />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#001237]">{ev.title}</p>
                  <span className="text-[11px] font-mono text-slate-500 inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {ev.timestamp
                      ? new Date(ev.timestamp).toLocaleString('en-GB', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                          timeZone: 'Africa/Lagos',
                        }) + ' WAT'
                      : ev.plannedDate
                        ? `Planned: ${new Date(ev.plannedDate).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', timeZone: 'Africa/Lagos' })}`
                        : 'Pending'}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-0.5">{ev.description}</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Actor: {ev.actor}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#001237]">Delivery &amp; Quality Documents</h2>
            {order.documents.length === 0 ? (
              <p className="text-xs text-slate-500">No waybills or certificates uploaded yet.</p>
            ) : (
              <ul className="space-y-2">
                {order.documents.map((doc) => (
                  <li key={doc.id} className="flex items-center justify-between gap-2 text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2">
                    <span className="flex items-center gap-2 min-w-0">
                      <FileText className="w-4 h-4 text-[#3B68DE] shrink-0" />
                      <span className="truncate font-semibold text-[#001237]">{doc.name}</span>
                    </span>
                    <StatusBadge label={doc.type} tone="neutral" />
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Verified Vendor Review Box (R13) */}
          <div id="review" className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#001237] flex items-center gap-1.5">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" /> Verified Vendor Review
            </h2>

            {order.reviewSubmitted ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 text-xs text-emerald-900">
                <strong>Review submitted</strong> — linked to verified order {order.orderNumber} and queued for moderation.
              </div>
            ) : !order.eligibleForReview ? (
              <p className="text-xs text-slate-600">
                Reviews are restricted to verified completed deliveries. Confirm full delivery above to unlock rating for {order.vendorCode}.
              </p>
            ) : (
              <form onSubmit={handleReviewSubmit} className="space-y-3">
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {(
                    [
                      { label: 'Quality', val: qualityScore, set: setQualityScore },
                      { label: 'Speed', val: speedScore, set: setSpeedScore },
                      { label: 'Comms', val: communicationScore, set: setCommunicationScore },
                    ] as const
                  ).map((metric) => (
                    <div key={metric.label}>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                        {metric.label} (1–5)
                      </label>
                      <select
                        value={metric.val}
                        onChange={(e) => metric.set(Number(e.target.value))}
                        className="w-full px-2 py-1.5 border border-slate-300 rounded-lg bg-white font-bold"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>{n} / 5</option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
                <div>
                  <label htmlFor="review-text" className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Written review *
                  </label>
                  <textarea
                    id="review-text"
                    required
                    rows={3}
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    placeholder="Comment on material quality, packaging condition, and delivery punctuality..."
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full px-4 py-2 rounded-lg text-xs font-bold bg-[#001237] text-white hover:bg-[#18243D]"
                >
                  Submit Verified Review
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
