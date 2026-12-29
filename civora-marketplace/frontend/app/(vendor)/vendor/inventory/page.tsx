'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Upload, CheckCircle2, AlertTriangle, Save } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { formatNgn } from '@/lib/mock-data/fixtures';
import { StatusBadge } from '@/components/ui/StatusBadge';

const SAMPLE_CSV_PREVIEW = [
  { row: 1, sku: 'DNG-CEM-50KG', qty: '140', unit: 'bag', status: 'valid', note: 'Valid stock update (+40 bags)' },
  { row: 2, sku: 'DNG-CEM-25KG', qty: '95', unit: 'bag', status: 'valid', note: 'Valid stock update (+15 bags)' },
  { row: 3, sku: 'UNKNOWN-SKU-9', qty: '-12', unit: 'bag', status: 'error', note: 'Rejected: Negative stock (-12) and unrecognized SKU.' },
];

export default function VendorInventoryPage() {
  const { offers, products, updateOfferStock } = useMarketplace();
  const myOffers = offers.filter((o) => o.vendorId === 'vnd-lagos-core');

  const [draftValues, setDraftValues] = useState<Record<string, { available: number; reserved: number }>>(
    () =>
      Object.fromEntries(
        myOffers.map((o) => [o.id, { available: o.availableQty, reserved: o.reservedQty }])
      )
  );
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [showBulkPreview, setShowBulkPreview] = useState(false);

  const handleSaveRow = (offerId: string) => {
    const vals = draftValues[offerId];
    if (!vals) return;
    if (vals.available < 0 || vals.reserved < 0) {
      setSavedBanner('Validation error: Stock quantities cannot be negative.');
      return;
    }
    updateOfferStock(offerId, {
      availableQty: vals.available,
      reservedQty: vals.reserved,
    });
    setSavedBanner('Preview inventory updated with fresh timestamp (visible immediately on Buyer Discovery).');
  };

  return (
    <div className="space-y-6">
      <Link href="/vendor" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#001237]">
        <ArrowLeft className="w-4 h-4" /> Back to Vendor Workbench
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]">
            Inventory &amp; Bulk Upload Preview (CVM-LAG-104)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track available, reserved, and returned stock with explicit units and update timestamps to prevent overselling (R08, R15).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowBulkPreview((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#4FAAA7] text-[#001237] shrink-0"
        >
          <Upload className="w-4 h-4" /> {showBulkPreview ? 'Hide' : 'Simulate'} Bulk CSV Upload Preview
        </button>
      </div>

      {savedBanner && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{savedBanner}</span>
        </div>
      )}

      {/* Bulk CSV Validation Preview */}
      {showBulkPreview && (
        <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#001237]">Bulk Stock CSV Dry-Run Preview (2 valid, 1 error)</h2>
            <StatusBadge label="Preview Only — No Live Commit" tone="warning" icon="warn" />
          </div>
          <div className="overflow-x-auto border border-slate-200 rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-3 py-2">Row</th>
                  <th className="px-3 py-2">SKU</th>
                  <th className="px-3 py-2">New Qty</th>
                  <th className="px-3 py-2">Validation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {SAMPLE_CSV_PREVIEW.map((r) => (
                  <tr key={r.row} className={r.status === 'error' ? 'bg-rose-50/70' : ''}>
                    <td className="px-3 py-2 font-mono">{r.row}</td>
                    <td className="px-3 py-2 font-mono font-bold">{r.sku}</td>
                    <td className="px-3 py-2">{r.qty} {r.unit}s</td>
                    <td className="px-3 py-2">
                      {r.status === 'valid' ? (
                        <span className="text-emerald-800 inline-flex items-center gap-1 font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5" /> {r.note}
                        </span>
                      ) : (
                        <span className="text-rose-800 inline-flex items-center gap-1 font-semibold">
                          <AlertTriangle className="w-3.5 h-3.5" /> {r.note}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Stock Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Material &amp; Packaging</th>
                <th className="px-4 py-3">Available</th>
                <th className="px-4 py-3">Reserved</th>
                <th className="px-4 py-3">Returned</th>
                <th className="px-4 py-3">Indicative Price</th>
                <th className="px-4 py-3">Last Updated</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myOffers.map((offer) => {
                const product = products.find((p) => p.id === offer.productId);
                const variant = product?.variants.find((v) => v.id === offer.variantId);
                const vals = draftValues[offer.id] || { available: offer.availableQty, reserved: offer.reservedQty };
                return (
                  <tr key={offer.id}>
                    <td className="px-4 py-3.5">
                      <p className="font-bold text-[#001237]">{product?.name}</p>
                      <p className="text-[11px] text-slate-500">{variant?.label} ({offer.unitOfMeasure})</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <input
                        type="number"
                        min={0}
                        aria-label={`Available quantity for ${variant?.label}`}
                        value={vals.available}
                        onChange={(e) =>
                          setDraftValues((prev) => ({
                            ...prev,
                            [offer.id]: { ...vals, available: Number(e.target.value) },
                          }))
                        }
                        className="w-20 px-2 py-1.5 border border-slate-300 rounded-lg font-bold text-[#001237]"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      <input
                        type="number"
                        min={0}
                        aria-label={`Reserved quantity for ${variant?.label}`}
                        value={vals.reserved}
                        onChange={(e) =>
                          setDraftValues((prev) => ({
                            ...prev,
                            [offer.id]: { ...vals, reserved: Number(e.target.value) },
                          }))
                        }
                        className="w-20 px-2 py-1.5 border border-slate-300 rounded-lg text-slate-700"
                      />
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">{offer.returnedQty} {offer.unitOfMeasure}s</td>
                    <td className="px-4 py-3.5 font-semibold text-[#001237]">{formatNgn(offer.indicativeUnitPriceNgn)}</td>
                    <td className="px-4 py-3.5 text-[11px] text-slate-500">
                      {new Date(offer.stockUpdatedAt).toLocaleString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                        timeZone: 'Africa/Lagos',
                      })}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleSaveRow(offer.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold bg-[#001237] text-white hover:bg-[#18243D]"
                      >
                        <Save className="w-3.5 h-3.5" /> Save
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
