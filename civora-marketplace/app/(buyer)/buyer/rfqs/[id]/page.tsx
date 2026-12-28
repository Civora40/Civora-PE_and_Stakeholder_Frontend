'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Lock,
  Edit3,
  CheckCircle2,
  AlertTriangle,
  ShieldCheck,
  MapPin,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { formatNgn } from '@/lib/mock-data/fixtures';
import { StatusBadge, rfqStatusMeta } from '@/components/ui/StatusBadge';

export default function RFQDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { rfqs, updateRFQ, acknowledgeRFQ, acceptQuote } = useMarketplace();

  const rfq = rfqs.find((r) => r.id === params.id);
  const [editNotes, setEditNotes] = useState(rfq?.buyerNotes || '');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [confirmQuoteId, setConfirmQuoteId] = useState<string | null>(null);

  if (!rfq) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
        <p className="font-bold text-[#001237]">RFQ not found</p>
        <Link href="/buyer/rfqs" className="text-xs font-semibold text-[#3B68DE] hover:underline">
          Back to My RFQs
        </Link>
      </div>
    );
  }

  const meta = rfqStatusMeta(rfq.status);

  const handleSaveEdit = () => {
    const res = updateRFQ(rfq.id, { buyerNotes: editNotes });
    if (res.ok) setStatusMessage(`Saved revision v${rfq.version + (rfq.status === 'submitted' ? 1 : 0)}.`);
    else setStatusMessage(res.error || 'Edit blocked by server lock.');
  };

  const handleSimulateAcknowledge = () => {
    acknowledgeRFQ(rfq.id, rfq.targetVendorIds[0] || 'vnd-lagos-core');
    setStatusMessage('Vendor acknowledgement simulated — buyer editing is now server-locked (R10).');
  };

  const handleConfirmAccept = (quoteId: string) => {
    const order = acceptQuote(rfq.id, quoteId);
    setConfirmQuoteId(null);
    if (order) {
      router.push(`/buyer/orders/${order.id}`);
    }
  };

  return (
    <div className="space-y-6">
      <Link href="/buyer/rfqs" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#001237]">
        <ArrowLeft className="w-4 h-4" /> Back to My RFQs
      </Link>

      {/* Header + Server Lock Banner */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold text-slate-600">{rfq.reference}</span>
              <span className="text-xs text-slate-400">Version {rfq.version}</span>
              <StatusBadge label={meta.label} tone={meta.tone} icon={meta.icon} />
            </div>
            <h1 className="text-2xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]">
              {rfq.title}
            </h1>
            <p className="text-xs text-slate-600 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#4FAAA7]" />
              Immutable delivery snapshot: <strong>{rfq.deliveryAddressSnapshot.label}</strong> —{' '}
              {rfq.deliveryAddressSnapshot.street}, {rfq.deliveryAddressSnapshot.locality}
            </p>
          </div>

          {rfq.status === 'submitted' && (
            <button
              type="button"
              onClick={handleSimulateAcknowledge}
              className="px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-700 text-white hover:bg-indigo-800 shrink-0"
            >
              Simulate Vendor Acknowledge (Lock Edits)
            </button>
          )}
        </div>

        {/* Server Permission State Banner (R10) */}
        {rfq.permissions.canEdit ? (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 text-xs text-blue-950 flex items-start gap-2.5">
            <Edit3 className="w-4 h-4 text-[#3B68DE] shrink-0 mt-0.5" />
            <div>
              <strong>Editing permitted by server policy</strong>{' '}
              {rfq.status === 'draft'
                ? '(Unsubmitted Draft — freely editable and deletable).'
                : '(Submitted & not yet acknowledged by any vendor). Once a vendor acknowledges, editing locks automatically.'}
            </div>
          </div>
        ) : (
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-3.5 text-xs text-indigo-950 flex items-start gap-2.5">
            <Lock className="w-4 h-4 text-indigo-700 shrink-0 mt-0.5" />
            <div>
              <strong>Editing Locked:</strong> {rfq.permissions.lockReason}
            </div>
          </div>
        )}

        {statusMessage && (
          <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-2.5 text-xs font-semibold">
            {statusMessage}
          </div>
        )}

        {/* Line Items Table */}
        <div className="border border-slate-200 rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="px-4 py-2.5">Material</th>
                <th className="px-4 py-2.5">Brand</th>
                <th className="px-4 py-2.5">Packaging / Variant</th>
                <th className="px-4 py-2.5 text-right">Quantity</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rfq.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3 font-semibold text-[#001237]">{item.productName}</td>
                  <td className="px-4 py-3 text-slate-600">{item.brandName}</td>
                  <td className="px-4 py-3 text-slate-600">{item.variantLabel}</td>
                  <td className="px-4 py-3 text-right font-bold text-[#001237]">
                    {item.quantity} {item.unitOfMeasure}s
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Editable Notes (when permitted) */}
        <div className="space-y-2">
          <label htmlFor="detail-notes" className="block text-xs font-bold text-slate-700">
            Buyer Instructions
          </label>
          <textarea
            id="detail-notes"
            rows={2}
            disabled={!rfq.permissions.canEdit}
            value={editNotes}
            onChange={(e) => setEditNotes(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg disabled:bg-slate-100 disabled:text-slate-500"
          />
          {rfq.permissions.canEdit && (
            <button
              type="button"
              onClick={handleSaveEdit}
              className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[#001237] text-white hover:bg-[#18243D]"
            >
              Save Changes
            </button>
          )}
        </div>
      </section>

      {/* Side-by-Side Vendor Quotations */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#001237]">
          Vendor Quotations Comparison ({rfq.quotes.length})
        </h2>

        {rfq.quotes.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-xs text-slate-600">
            No vendor quotations submitted yet. Switch to the <strong>Vendor</strong> preview role in the top bar to acknowledge &amp; quote this RFQ, or inspect <Link href="/buyer/rfqs/rfq-0135" className="text-[#3B68DE] font-bold underline">RFQ-2026-0135</Link> for side-by-side quotes.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {rfq.quotes.map((qt) => (
              <div
                key={qt.id}
                className={`bg-white rounded-2xl p-5 border space-y-4 ${
                  qt.status === 'accepted' ? 'border-emerald-500 ring-1 ring-emerald-500' : 'border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link href={`/vendors/${qt.vendorId}`} className="font-bold text-[#001237] hover:text-[#3B68DE]">
                      {qt.vendorName}
                    </Link>
                    <p className="text-[11px] font-mono text-slate-500">
                      {qt.vendorCode} • Quoted against RFQ v{qt.rfqVersion}
                    </p>
                  </div>
                  {qt.isPartialOffer ? (
                    <StatusBadge label={`Partial (${qt.offeredQty})`} tone="warning" icon="warn" />
                  ) : (
                    <StatusBadge label="Full Qty" tone="success" icon="check" />
                  )}
                </div>

                <dl className="grid grid-cols-2 gap-2.5 text-xs bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                  <div>
                    <dt className="text-slate-500">Unit price</dt>
                    <dd className="font-bold text-[#001237]">{formatNgn(qt.unitPriceNgn)}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Offered qty</dt>
                    <dd className="font-bold text-[#001237]">{qt.offeredQty} units</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">
                      Shipping ({qt.shippingType === 'confirmed_quote' ? 'Confirmed' : 'Illustrative Est.'})
                    </dt>
                    <dd className="font-bold text-[#001237]">{formatNgn(qt.shippingNgn)}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500">Lead time</dt>
                    <dd className="font-bold text-[#001237]">{qt.leadTimeDays} day(s)</dd>
                  </div>
                  <div className="col-span-2 pt-2 border-t border-slate-200 flex items-center justify-between">
                    <dt className="font-bold text-[#001237]">Landed Total</dt>
                    <dd className="text-base font-extrabold text-[#001237]">{formatNgn(qt.landedTotalNgn)}</dd>
                  </div>
                </dl>

                <p className="text-xs text-slate-600">{qt.notes}</p>

                {rfq.status !== 'accepted' && rfq.status !== 'cancelled' && (
                  <button
                    type="button"
                    onClick={() => setConfirmQuoteId(qt.id)}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#4FAAA7] text-[#001237] hover:bg-[#3f9794]"
                  >
                    <ShieldCheck className="w-4 h-4" /> Accept Quotation (No Live Payment)
                  </button>
                )}

                {qt.status === 'accepted' && (
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                    <CheckCircle2 className="w-4 h-4" /> Accepted &amp; converted to order
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Explicit Acceptance Confirmation Dialog */}
      {confirmQuoteId && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl border border-slate-200">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-[#001237]">Confirm Quotation Acceptance</h3>
                <p className="text-xs text-slate-600 mt-1">
                  This creates a preview procurement order and opens the delivery tracking timeline. No live payment or external notification is triggered in Phase 01 (R23).
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmQuoteId(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleConfirmAccept(confirmQuoteId)}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-[#001237] text-white"
              >
                Confirm &amp; Create Preview Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
