'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  FileText,
  MapPin,
  Package,
  Scale,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { calculateStraightLineKm, formatNgn } from '@/lib/mock-data/fixtures';
import { DeliveryAddressPicker } from '@/components/ui/DeliveryAddressPicker';
import { ShippingEstimate, StockIndicator, VendorScorecard } from '@/components/ui/StockAndShipping';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { products, brands, vendors, offers, selectedAddress, protectedHref } = useMarketplace();

  const product = products.find((p) => p.id === params.id);
  const initialQty = Math.max(1, Number(searchParams.get('qty')) || 200);

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    product?.variants[0]?.id || ''
  );
  const [requestedQty, setRequestedQty] = useState<number>(initialQty);
  const [optInSplit, setOptInSplit] = useState<boolean>(false);

  const brand = product ? brands.find((b) => b.id === product.brandId) : null;
  const activeVariant =
    product?.variants.find((v) => v.id === selectedVariantId) || product?.variants[0];

  const variantOffers = useMemo(() => {
    if (!product || !activeVariant) return [];
    return offers
      .filter((o) => o.productId === product.id && o.variantId === activeVariant.id)
      .map((o) => {
        const vendor = vendors.find((v) => v.id === o.vendorId)!;
        const distanceKm = calculateStraightLineKm(
          selectedAddress.lat,
          selectedAddress.lng,
          vendor.lat,
          vendor.lng
        );
        const deliversHere = !vendor.excludedLocalities.includes(selectedAddress.locality);
        return { offer: o, vendor, distanceKm, deliversHere };
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [product, activeVariant, offers, vendors, selectedAddress]);

  const singleVendorCanFulfill = variantOffers.some(
    (vo) => vo.deliversHere && vo.offer.availableQty >= requestedQty
  );
  const combinedAvailable = variantOffers
    .filter((vo) => vo.deliversHere)
    .reduce((sum, vo) => sum + vo.offer.availableQty, 0);
  const splitFeasible = !singleVendorCanFulfill && variantOffers.length >= 2 && combinedAvailable >= requestedQty;

  // Proposed explicit split allocation (never automatic — requires optInSplit checkbox!)
  const splitPlan = useMemo(() => {
    if (!splitFeasible) return [];
    let remaining = requestedQty;
    const plan: { vendorId: string; vendorName: string; vendorCode: string; qty: number }[] = [];
    for (const vo of variantOffers.filter((x) => x.deliversHere)) {
      if (remaining <= 0) break;
      const take = Math.min(remaining, vo.offer.availableQty);
      if (take > 0) {
        plan.push({
          vendorId: vo.vendor.id,
          vendorName: vo.vendor.name,
          vendorCode: vo.vendor.code,
          qty: take,
        });
        remaining -= take;
      }
    }
    return plan;
  }, [splitFeasible, variantOffers, requestedQty]);

  if (!product || !activeVariant) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
        <h1 className="text-lg font-bold text-[#001237]">Material not found</h1>
        <Link href="/" className="text-sm font-semibold text-[#3B68DE] hover:underline">
          Back to Marketplace Discovery
        </Link>
      </div>
    );
  }

  const totalWeightKg = activeVariant.unitWeightKg ? activeVariant.unitWeightKg * requestedQty : null;

  const handleProceedToRFQ = (vendorId?: string) => {
    const qs = new URLSearchParams({
      productId: product.id,
      variantId: activeVariant.id,
      qty: String(requestedQty),
    });
    if (vendorId) qs.set('vendorId', vendorId);
    if (optInSplit && splitPlan.length > 1) qs.set('split', 'true');
    router.push(protectedHref(`/buyer/rfqs/new?${qs.toString()}`, 'buyer'));
  };

  return (
    <div className="space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#001237]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Discovery
      </Link>

      {/* Product Specification & Variant Selector */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-4">
          {product.imageUrl && (
            <div className="relative aspect-[16/8] rounded-2xl overflow-hidden bg-[#EEF2F7] border border-slate-200">
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                priority
                unoptimized
                className="object-cover"
              />
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/brands/${product.brandId}`}
              className="text-xs font-bold text-[#3B68DE] bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-full hover:underline"
            >
              Brand: {brand?.name || 'Custom'}
            </Link>
            <StatusBadge label={product.category} tone="neutral" />
            {product.registryStatus === 'pending_moderation' ? (
              <StatusBadge label="Pending Shared Catalogue Approval" tone="warning" icon="clock" />
            ) : (
              <StatusBadge label={`Standard: ${product.standardRef}`} tone="success" icon="verified" />
            )}
          </div>

          <h1 className="text-2xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]">
            {product.name}
          </h1>
          <p className="text-sm text-slate-700">{product.summary}</p>
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700">
            <strong className="text-[#001237]">Technical Specification:</strong> {product.technicalSpec}
          </div>

          {/* Packaging Variant Selector (Separate from Quantity!) */}
          <div className="space-y-2">
            <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
              1. Select Packaging / Unit Variant
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {product.variants.map((v) => {
                const active = v.id === activeVariant.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setSelectedVariantId(v.id);
                      setOptInSplit(false);
                    }}
                    className={`text-left p-3 rounded-xl border transition-colors ${
                      active
                        ? 'border-[#001237] bg-[#001237]/5 ring-1 ring-[#001237]'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <p className="text-xs font-bold text-[#001237]">{v.label}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{v.skuSpec}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quantity & Delivery Destination Box */}
        <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
          <DeliveryAddressPicker />

          <div>
            <label htmlFor="detail-qty" className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
              2. Quantity ({activeVariant.unitOfMeasure}s) — separate from unit weight
            </label>
            <div className="flex items-center gap-3">
              <input
                id="detail-qty"
                type="number"
                min={1}
                value={requestedQty}
                onChange={(e) => setRequestedQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-32 px-3 py-2 text-sm font-bold border border-slate-300 rounded-lg bg-white"
              />
              <span className="text-xs text-slate-600">
                {activeVariant.unitOfMeasure}(s) of <strong>{activeVariant.label}</strong>
              </span>
            </div>
            {totalWeightKg !== null && (
              <p className="mt-1.5 inline-flex items-center gap-1 text-xs text-slate-600">
                <Scale className="w-3.5 h-3.5 text-[#4FAAA7]" aria-hidden="true" />
                Total calculated weight: <strong>{totalWeightKg.toLocaleString('en-NG')} kg</strong> (
                {(totalWeightKg / 1000).toFixed(2)} tonnes)
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => handleProceedToRFQ()}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-[#001237] text-white hover:bg-[#18243D]"
          >
            <FileText className="w-4 h-4" />
            <span>Draft RFQ for {requestedQty} {activeVariant.unitOfMeasure}s</span>
          </button>
          <p className="text-[11px] text-slate-500">
            Creating a draft or submitting an RFQ never automatically deducts stock or places an order (D06).
          </p>
        </div>
      </section>

      {/* Insufficient Single-Vendor Stock & Explicit Opt-In Split Sourcing (R09, D06) */}
      {splitFeasible && (
        <section className="bg-amber-50 border border-amber-300 rounded-2xl p-5 space-y-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1 text-sm text-amber-950">
              <h2 className="font-bold">
                Insufficient single-vendor stock for {requestedQty} {activeVariant.unitOfMeasure}s — Optional Split Sourcing Available
              </h2>
              <p className="text-xs text-amber-900">
                No single supplier currently holds {requestedQty} {activeVariant.unitOfMeasure}s, but {splitPlan.length} nearby suppliers hold {combinedAvailable} {activeVariant.unitOfMeasure}s combined. Split sourcing is strictly opt-in and never allocated silently:
              </p>
              <ul className="mt-2 space-y-1 text-xs font-medium">
                {splitPlan.map((p) => (
                  <li key={p.vendorId} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                    <span>
                      <strong>{p.vendorName} ({p.vendorCode}):</strong> {p.qty} {activeVariant.unitOfMeasure}s
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-amber-200">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-[#001237] cursor-pointer">
              <input
                type="checkbox"
                checked={optInSplit}
                onChange={(e) => setOptInSplit(e.target.checked)}
                className="w-4 h-4 rounded border-amber-400 text-[#001237]"
              />
              <span>I explicitly approve split-sourcing RFQ across these {splitPlan.length} vendors</span>
            </label>
            <button
              type="button"
              disabled={!optInSplit}
              onClick={() => handleProceedToRFQ()}
              className="px-4 py-2 rounded-lg text-xs font-bold bg-[#001237] text-white disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Create Split-Sourcing RFQ
            </button>
          </div>
        </section>
      )}

      {/* Vendor Offers Table / Cards */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#001237]">
            Supplier Offers for {activeVariant.label} ({variantOffers.length})
          </h2>
          <Link
            href={protectedHref('/buyer/vendors', 'buyer')}
            className="text-xs font-bold text-[#3B68DE] hover:underline"
          >
            Open side-by-side comparison matrix
          </Link>
        </div>

        {variantOffers.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-2">
            <Package className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-[#001237]">No pre-priced vendor offers for this variant yet</p>
            <p className="text-xs text-slate-600">
              You can still draft an open RFQ for {activeVariant.label} and invite verified suppliers to quote.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {variantOffers.map(({ offer, vendor, distanceKm, deliversHere }) => {
              const estSubtotal =
                offer.indicativeUnitPriceNgn !== null
                  ? offer.indicativeUnitPriceNgn * Math.min(requestedQty, offer.availableQty)
                  : null;
              const estLanded =
                estSubtotal !== null && offer.shippingEstimateNgn !== null
                  ? estSubtotal + offer.shippingEstimateNgn
                  : null;

              return (
                <div
                  key={offer.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
                >
                  <div className="lg:col-span-5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {vendor.logoUrl && (
                          <span className="w-9 h-9 rounded-xl bg-[#F6F8FB] border border-slate-200 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                            <Image
                              src={vendor.logoUrl}
                              alt={`${vendor.name} brand icon`}
                              width={28}
                              height={28}
                              unoptimized
                              className="w-full h-full object-contain"
                            />
                          </span>
                        )}
                        <Link
                          href={`/vendors/${vendor.id}`}
                          className="text-base font-bold text-[#001237] hover:text-[#3B68DE]"
                        >
                          {vendor.name}
                        </Link>
                      </div>
                      {!deliversHere && (
                        <StatusBadge label={`No delivery to ${selectedAddress.locality}`} tone="danger" icon="warn" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#4FAAA7]" />
                      {vendor.locality}, {vendor.state} • <strong>~{distanceKm} km</strong> straight-line
                    </p>
                    <VendorScorecard vendor={vendor} compact />
                  </div>

                  <div className="lg:col-span-4 space-y-2">
                    <StockIndicator offer={offer} requestedQty={requestedQty} />
                    <ShippingEstimate
                      amountNgn={offer.shippingEstimateNgn}
                      basis={offer.shippingBasis}
                      distanceKm={distanceKm}
                    />
                  </div>

                  <div className="lg:col-span-3 flex flex-col lg:items-end justify-between gap-3 border-t lg:border-t-0 pt-3 lg:pt-0 border-slate-100">
                    <div className="lg:text-right">
                      <span className="text-[11px] text-slate-500 block">
                        Indicative unit ({offer.unitOfMeasure})
                      </span>
                      <span className="text-lg font-extrabold text-[#001237]">
                        {formatNgn(offer.indicativeUnitPriceNgn)}
                      </span>
                      {estLanded !== null && (
                        <span className="block text-[11px] text-slate-600">
                          Est. landed ({Math.min(requestedQty, offer.availableQty)} {offer.unitOfMeasure}s):{' '}
                          <strong>{formatNgn(estLanded)}</strong>
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={!deliversHere}
                      onClick={() => handleProceedToRFQ(vendor.id)}
                      className="px-3.5 py-2 rounded-lg text-xs font-bold bg-[#4FAAA7] text-[#001237] hover:bg-[#3f9794] disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Request Quote from {vendor.code}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
