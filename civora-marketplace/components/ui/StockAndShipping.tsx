'use client';

import React from 'react';
import { Package, Truck, Star, Clock, ShieldCheck, ShieldAlert, AlertTriangle } from 'lucide-react';
import { Vendor, VendorOffer } from '@/types';
import { formatNgn } from '@/lib/mock-data/fixtures';

export function StockIndicator({
  offer,
  requestedQty,
}: {
  offer: VendorOffer;
  requestedQty?: number;
}) {
  const isShort = requestedQty !== undefined && requestedQty > offer.availableQty;
  const updatedTime = new Date(offer.stockUpdatedAt).toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Lagos',
  });

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span
          className={`inline-flex items-center gap-1 font-semibold ${
            isShort ? 'text-amber-800' : 'text-emerald-800'
          }`}
        >
          {isShort ? (
            <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
          ) : (
            <Package className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-hidden="true" />
          )}
          <span>
            {offer.availableQty} {offer.unitOfMeasure}s available
          </span>
        </span>
        <span className="text-slate-400">•</span>
        <span className="text-slate-600">{offer.reservedQty} reserved</span>
      </div>
      {isShort && requestedQty && (
        <p className="text-[11px] font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1">
          Short of {requestedQty} requested by {requestedQty - offer.availableQty} {offer.unitOfMeasure}s — opt-in split sourcing available.
        </p>
      )}
      <p className="text-[11px] text-slate-500">Stock updated: {updatedTime} WAT</p>
    </div>
  );
}

export function ShippingEstimate({
  amountNgn,
  basis,
  distanceKm,
}: {
  amountNgn: number | null;
  basis: 'illustrative_estimate' | 'confirmed_quote' | 'quote_required';
  distanceKm?: number;
}) {
  return (
    <div className="text-xs space-y-0.5">
      <div className="flex items-center gap-1.5 font-semibold text-[#001237]">
        <Truck className="w-3.5 h-3.5 text-[#3B68DE] shrink-0" aria-hidden="true" />
        <span>
          {basis === 'quote_required' || amountNgn === null
            ? 'Shipping: Quote required'
            : `Shipping: ${formatNgn(amountNgn)}`}
        </span>
      </div>
      <p className="text-[11px] text-slate-500">
        {basis === 'confirmed_quote'
          ? 'Vendor-confirmed haulage quote'
          : basis === 'illustrative_estimate'
            ? 'Illustrative preview estimate — not a binding rate'
            : 'Confirmed upon vendor RFQ quotation'}
        {distanceKm !== undefined ? ` • ~${distanceKm} km straight-line` : ''}
      </p>
    </div>
  );
}

export function VendorScorecard({ vendor, compact = false }: { vendor: Vendor; compact?: boolean }) {
  const m = vendor.metrics;
  const isUnrated = m.completedOrders === 0 || m.qualityRating === null;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-[#001237] border border-slate-200">
          {vendor.code}
        </span>
        {vendor.verified ? (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
            <ShieldCheck className="w-3 h-3" aria-hidden="true" />
            Verified Supplier
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">
            <ShieldAlert className="w-3 h-3" aria-hidden="true" />
            Verification Pending
          </span>
        )}
      </div>

      {isUnrated ? (
        <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5">
          <strong>Unrated vendor</strong> — 0 verified completed orders on Civora Marketplace yet.
        </p>
      ) : (
        <div className={`grid ${compact ? 'grid-cols-2 gap-2' : 'grid-cols-2 sm:grid-cols-4 gap-2.5'} text-xs`}>
          <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
            <div className="flex items-center gap-1 text-slate-500 text-[11px]">
              <Star className="w-3 h-3 text-amber-500 fill-amber-500" aria-hidden="true" />
              <span>Quality</span>
            </div>
            <p className="font-bold text-[#001237] mt-0.5">
              {m.qualityRating}/5 <span className="font-normal text-slate-500">({m.verifiedReviewsCount})</span>
            </p>
          </div>
          <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
            <div className="text-slate-500 text-[11px]">On-time delivery</div>
            <p className="font-bold text-[#001237] mt-0.5">
              {m.onTimeDeliveryRate}% <span className="font-normal text-slate-500">({m.completedOrders} orders)</span>
            </p>
          </div>
          {!compact && (
            <>
              <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                <div className="text-slate-500 text-[11px]">Cancel / Return</div>
                <p className="font-bold text-[#001237] mt-0.5">
                  {m.cancellationRate}% / {m.returnRate}%
                </p>
              </div>
              <div className="bg-slate-50 rounded-lg p-2 border border-slate-100">
                <div className="flex items-center gap-1 text-slate-500 text-[11px]">
                  <Clock className="w-3 h-3 text-[#3B68DE]" aria-hidden="true" />
                  <span>Median reply</span>
                </div>
                <p className="font-bold text-[#001237] mt-0.5">{m.medianResponseHours} hrs</p>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
