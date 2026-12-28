'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Lock, Send } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { StatusBadge, rfqStatusMeta } from '@/components/ui/StatusBadge';

export default function VendorRFQInboxPage() {
  const { rfqs, acknowledgeRFQ, submitVendorQuote } = useMarketplace();
  const vendorId = 'vnd-lagos-core';
  const vendorCode = 'CVM-LAG-104';
  const vendorName = 'Surulere & Mushin Builders Depot';

  const incoming = rfqs.filter((r) => r.targetVendorIds.includes(vendorId) && r.status !== 'draft');
  const [quotingRfqId, setQuotingRfqId] = useState<string | null>(null);
  const [unitPrice, setUnitPrice] = useState<number>(9150);
  const [offeredQty, setOfferedQty] = useState<number>(100);
  const [shippingNgn, setShippingNgn] = useState<number>(18500);
  const [leadDays, setLeadDays] = useState<number>(1);
  const [notes, setNotes] = useState<string>('Confirmed Surulere flatbed dispatch within 24 hours.');
  const [toast, setToast] = useState<string | null>(null);

  const handleQuoteSubmit = (rfqId: string, rfqVersion: number, requestedQty: number) => {
    const subtotal = unitPrice * offeredQty;
    submitVendorQuote(rfqId, {
      rfqId,
      vendorId,
      vendorCode,
      vendorName,
      rfqVersion,
      unitPriceNgn: unitPrice,
      offeredQty,
      isPartialOffer: offeredQty < requestedQty,
      subtotalNgn: subtotal,
      shippingNgn,
      shippingType: 'confirmed_quote',
      landedTotalNgn: subtotal + shippingNgn,
      leadTimeDays: leadDays,
      validUntil: '2026-12-31T17:00:00+01:00',
      notes,
    });
    setQuotingRfqId(null);
    setToast(`Quotation submitted against RFQ v${rfqVersion}. Visible immediately in Buyer RFQ view.`);
  };

  return (
    <div className="space-y-6">
      <Link href="/vendor" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#001237]">
        <ArrowLeft className="w-4 h-4" /> Back to Vendor Workbench
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]">
          Vendor RFQ Inbox ({vendorCode})
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Acknowledge only the current RFQ version (locking buyer edits) and issue confirmed landed quotations (R10, R11).
        </p>
      </div>

      {toast && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{toast}</span>
        </div>
      )}

      <div className="space-y-4">
        {incoming.map((rfq) => {
          const meta = rfqStatusMeta(rfq.status);
          const reqQty = rfq.items[0]?.quantity || 100;
          const alreadyQuoted = rfq.quotes.some((q) => q.vendorId === vendorId);

          return (
            <div key={rfq.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-600">{rfq.reference}</span>
                    <StatusBadge label={`Current Version: v${rfq.version}`} tone="info" />
                    <StatusBadge label={meta.label} tone={meta.tone} icon={meta.icon} />
                  </div>
                  <h2 className="text-base font-bold text-[#001237]">{rfq.title}</h2>
                  <p className="text-xs text-slate-600">
                    {rfq.items.map((i) => `${i.quantity} ${i.unitOfMeasure}s ${i.productName} (${i.variantLabel})`).join(' • ')}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Destination: <strong>{rfq.deliveryAddressSnapshot.label}</strong> ({rfq.deliveryAddressSnapshot.locality})
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {rfq.status === 'submitted' && (
                    <button
                      type="button"
                      onClick={() => {
                        acknowledgeRFQ(rfq.id, vendorId);
                        setToast(`Acknowledged ${rfq.reference} v${rfq.version}. Buyer editing is now locked.`);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-indigo-700 text-white hover:bg-indigo-800"
                    >
                      <Lock className="w-3.5 h-3.5" /> Acknowledge v{rfq.version}
                    </button>
                  )}
                  {!alreadyQuoted && rfq.status !== 'cancelled' && rfq.status !== 'accepted' && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuotingRfqId(rfq.id);
                        setOfferedQty(Math.min(100, reqQty));
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-[#001237] text-white"
                    >
                      <Send className="w-3.5 h-3.5" /> Issue Quote
                    </button>
                  )}
                  {alreadyQuoted && <StatusBadge label="Quote Submitted" tone="success" icon="check" />}
                </div>
              </div>

              {quotingRfqId === rfq.id && (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                  <h3 className="text-xs font-bold text-[#001237]">
                    Quote against {rfq.reference} (Version v{rfq.version})
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Unit Price (₦)</label>
                      <input
                        type="number"
                        value={unitPrice}
                        onChange={(e) => setUnitPrice(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Offered Qty</label>
                      <input
                        type="number"
                        value={offeredQty}
                        onChange={(e) => setOfferedQty(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Confirmed Shipping (₦)</label>
                      <input
                        type="number"
                        value={shippingNgn}
                        onChange={(e) => setShippingNgn(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-600 mb-1">Lead Time (Days)</label>
                      <input
                        type="number"
                        min={1}
                        value={leadDays}
                        onChange={(e) => setLeadDays(Number(e.target.value))}
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg bg-white font-bold"
                      />
                    </div>
                  </div>
                  <input
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg bg-white"
                    placeholder="Delivery & batch notes..."
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setQuotingRfqId(null)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-200"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleQuoteSubmit(rfq.id, rfq.version, reqQty)}
                      className="px-4 py-1.5 rounded-lg text-xs font-bold bg-[#4FAAA7] text-[#001237]"
                    >
                      Submit Confirmed Quote
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
