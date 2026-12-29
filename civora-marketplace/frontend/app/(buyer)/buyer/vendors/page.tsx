'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BarChart3, ArrowRight } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { calculateStraightLineKm, formatNgn } from '@/lib/mock-data/fixtures';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { DeliveryAddressPicker } from '@/components/ui/DeliveryAddressPicker';

export default function VendorComparisonPage() {
  const { products, offers, vendors, selectedAddress } = useMarketplace();
  const [productId, setProductId] = useState<string>('prod-cement-3x');
  const [qty, setQty] = useState<number>(200);

  const product = products.find((p) => p.id === productId) || products[0];
  const productOffers = offers
    .filter((o) => o.productId === product.id)
    .map((offer) => {
      const vendor = vendors.find((v) => v.id === offer.vendorId)!;
      const variant = product.variants.find((v) => v.id === offer.variantId);
      const distanceKm = calculateStraightLineKm(
        selectedAddress.lat,
        selectedAddress.lng,
        vendor.lat,
        vendor.lng
      );
      const canFill = offer.availableQty >= qty;
      const landed =
        offer.indicativeUnitPriceNgn !== null && offer.shippingEstimateNgn !== null
          ? offer.indicativeUnitPriceNgn * Math.min(qty, offer.availableQty) + offer.shippingEstimateNgn
          : null;
      return { offer, vendor, variant, distanceKm, canFill, landed };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif] flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-[#4FAAA7]" /> Side-by-Side Vendor Comparison
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Compare stock availability, straight-line distance, illustrative shipping vs quote-required status, and verified performance metrics (R12, R14).
          </p>
        </div>
        <div className="w-full lg:w-80">
          <DeliveryAddressPicker />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-end gap-4">
        <div className="min-w-[240px] flex-1">
          <label htmlFor="compare-product" className="block text-xs font-semibold text-slate-700 mb-1">
            Material to compare
          </label>
          <select
            id="compare-product"
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="compare-qty" className="block text-xs font-semibold text-slate-700 mb-1">
            Requested Qty
          </label>
          <input
            id="compare-qty"
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))}
            className="w-28 px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
          />
        </div>
      </div>

      {/* Responsive Comparison Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 uppercase tracking-wider text-[11px]">
              <tr>
                <th className="px-4 py-3">Vendor &amp; Code</th>
                <th className="px-4 py-3">Variant</th>
                <th className="px-4 py-3">Distance</th>
                <th className="px-4 py-3">Available Stock</th>
                <th className="px-4 py-3">Unit / Shipping (Est.)</th>
                <th className="px-4 py-3">Est. Landed</th>
                <th className="px-4 py-3">Reliability</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {productOffers.map(({ offer, vendor, variant, distanceKm, canFill, landed }) => (
                <tr key={offer.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3.5">
                    <Link href={`/vendors/${vendor.id}`} className="font-bold text-[#001237] hover:text-[#3B68DE] block">
                      {vendor.name}
                    </Link>
                    <span className="font-mono text-[11px] text-slate-500">{vendor.code}</span>
                  </td>
                  <td className="px-4 py-3.5 text-slate-700">{variant?.label}</td>
                  <td className="px-4 py-3.5">
                    <strong>~{distanceKm} km</strong>
                    <span className="block text-[11px] text-slate-500">Straight-line</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="font-bold text-[#001237]">
                      {offer.availableQty} {offer.unitOfMeasure}s
                    </span>
                    <div className="mt-1">
                      {canFill ? (
                        <StatusBadge label="Covers qty" tone="success" />
                      ) : (
                        <StatusBadge label={`Short ${qty - offer.availableQty}`} tone="warning" />
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="font-semibold text-[#001237] block">
                      {formatNgn(offer.indicativeUnitPriceNgn)}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Ship: {formatNgn(offer.shippingEstimateNgn)} (est.)
                    </span>
                  </td>
                  <td className="px-4 py-3.5 font-extrabold text-[#001237]">
                    {formatNgn(landed)}
                    {!canFill && landed !== null && (
                      <span className="block font-normal text-[10px] text-amber-800">
                        For {offer.availableQty} {offer.unitOfMeasure}s only
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    {vendor.metrics.qualityRating ? (
                      <>
                        <span className="font-bold text-[#001237]">{vendor.metrics.qualityRating}/5</span>{' '}
                        <span className="text-slate-500">({vendor.metrics.verifiedReviewsCount})</span>
                        <span className="block text-[11px] text-slate-500">
                          {vendor.metrics.onTimeDeliveryRate}% on-time • {vendor.metrics.cancellationRate}% cancel
                        </span>
                      </>
                    ) : (
                      <StatusBadge label="Unrated" tone="neutral" />
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <Link
                      href={`/buyer/rfqs/new?productId=${product.id}&variantId=${offer.variantId}&vendorId=${vendor.id}&qty=${Math.min(qty, offer.availableQty)}`}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg font-bold bg-[#001237] text-white hover:bg-[#18243D]"
                    >
                      RFQ <ArrowRight className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
