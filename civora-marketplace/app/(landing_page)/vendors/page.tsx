'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  Search,
  MapPin,
  ShieldCheck,
  ShieldAlert,
  Star,
  Clock,
  Plus,
  ChevronDown,
  ChevronUp,
  BarChart3,
  Package,
  Truck,
  Store,
  CheckCircle2,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { calculateStraightLineKm, formatNgn } from '@/lib/mock-data/fixtures';
import { DeliveryAddressPicker } from '@/components/ui/DeliveryAddressPicker';
import { LocationVendorMap } from '@/components/ui/LocationVendorMap';
import { reverseGeocodeCoords } from '@/lib/location/geocoding';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PublicHeroFrame } from '@/components/layout/PublicHeroFrame';

const RADIUS_STEPS = [5, 10, 25, 50, 100];

// Relative visual positions for the schematic proximity radar (clamped safely for 360px+ viewports)
const RADAR_POSITIONS: Record<string, { top: string; left: string }> = {
  'vnd-lagos-core': { top: '40%', left: '44%' },
  'vnd-apapa-bulk': { top: '65%', left: '54%' },
  'vnd-ikeja-prime': { top: '20%', left: '34%' },
  'vnd-vi-chem': { top: '68%', left: '72%' },
};

export default function VendorsDirectoryPage() {
  const { vendors, offers, products, selectedAddress, addAddress, protectedHref } = useMarketplace();
  const [query, setQuery] = useState('');
  const [radiusKm, setRadiusKm] = useState<number>(25);
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'nearest' | 'rating' | 'response'>('nearest');
  const [expandedVendorId, setExpandedVendorId] = useState<string | null>('vnd-lagos-core');
  const [pinFeedback, setPinFeedback] = useState<string | null>(null);

  const handleMapPinChange = async (lat: number, lng: number) => {
    setPinFeedback(`Locating pinned coordinates (${lat.toFixed(4)}, ${lng.toFixed(4)})...`);
    const resolved = await reverseGeocodeCoords(lat, lng);
    addAddress({
      label: `${resolved.locality} Map Pin`,
      projectName: `${resolved.locality} Pinned Location`,
      street: resolved.street,
      locality: resolved.locality,
      state: resolved.state,
      lat,
      lng,
      contactName: 'Site Receiver',
      contactPhone: '',
      isDefault: false,
      serviceable: true,
      archived: false,
      hasPin: true,
    });
    setPinFeedback(`Showing closest vendors to ${resolved.locality}, ${resolved.state}`);
  };

  const allEnriched = useMemo(() => {
    return vendors.map((vendor) => {
      const distanceKm = calculateStraightLineKm(
        selectedAddress.lat,
        selectedAddress.lng,
        vendor.lat,
        vendor.lng
      );
      const vendorOffers = offers.filter((o) => o.vendorId === vendor.id);
      const deliversHere = !vendor.excludedLocalities.includes(selectedAddress.locality);
      const totalStockUnits = vendorOffers.reduce((sum, o) => sum + o.availableQty, 0);
      return { vendor, distanceKm, vendorOffers, deliversHere, totalStockUnits };
    });
  }, [vendors, offers, selectedAddress]);

  const filteredVendors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEnriched
      .filter(({ vendor, distanceKm }) => {
        if (verifiedOnly && !vendor.verified) return false;
        if (distanceKm > radiusKm) return false;
        if (!q) return true;
        return (
          vendor.name.toLowerCase().includes(q) ||
          vendor.code.toLowerCase().includes(q) ||
          vendor.locality.toLowerCase().includes(q) ||
          vendor.servicesOffered.some((s) => s.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'nearest') return a.distanceKm - b.distanceKm;
        if (sortBy === 'rating')
          return (b.vendor.metrics.qualityRating ?? -1) - (a.vendor.metrics.qualityRating ?? -1);
        return (
          (a.vendor.metrics.medianResponseHours ?? 999) -
          (b.vendor.metrics.medianResponseHours ?? 999)
        );
      });
  }, [allEnriched, query, radiusKm, verifiedOnly, sortBy]);

  const verifiedCount = filteredVendors.filter((v) => v.vendor.verified).length;

  return (
    <div className="w-full pb-12">
      {/* Same Full-Bleed Framed Hero as Main Page + Interactive Proximity Corridor Radar */}
      <PublicHeroFrame
        imageSrc="/images/structural_facade.jpg"
        imageAlt="Verified construction material suppliers and depots"
        eyebrow="Verified Supplier Network"
        titleLine1="Compare Trusted Depots."
        titleLine2={`Around ${selectedAddress.locality}.`}
        subtitle="Inspect supplier codes, straight-line distance from your active project site, live stock freshness, and verified delivery metrics before requesting quotations."
        metaLeft={`[ ${filteredVendors.length} ACTIVE SUPPLIER(S) • ${verifiedCount} VERIFIED ]`}
        metaRight={`[ RADIUS: ${radiusKm} KM STRAIGHT-LINE ]`}
        rightSlot={
          <div className="bg-[#001237]/80 backdrop-blur-md border border-white/20 rounded-2xl p-5 flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-[0.14em] text-white/75">
              <span>{'// CORRIDOR RADAR'}</span>
              <span className="text-[#4FAAA7]">{selectedAddress.locality.toUpperCase()}</span>
            </div>

            <div className="relative min-h-[190px] flex items-center justify-center overflow-hidden">
              <div className="w-44 h-44 rounded-full border border-white/15 absolute" />
              <div className="w-28 h-28 rounded-full border border-[#4FAAA7]/35 absolute" />
              <div className="w-12 h-12 rounded-full border border-[#4FAAA7]/60 bg-[#4FAAA7]/15 absolute flex items-center justify-center">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4FAAA7] ring-4 ring-[#4FAAA7]/30" />
              </div>

              <span className="absolute top-[56%] text-[10px] font-mono font-bold uppercase tracking-wider text-[#D8F2F0] bg-[#001237]/90 px-2 py-0.5 rounded">
                Site: {selectedAddress.locality}
              </span>

              {allEnriched.map(({ vendor, distanceKm }) => {
                const pos = RADAR_POSITIONS[vendor.id] || { top: '30%', left: '68%' };
                const inRange = distanceKm <= radiusKm;
                const isSelected = expandedVendorId === vendor.id;
                return (
                  <button
                    key={vendor.id}
                    type="button"
                    onClick={() => setExpandedVendorId(vendor.id)}
                    style={{ top: pos.top, left: pos.left }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 px-2 py-1 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer border whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#D8F2F0] text-[#001237] border-white scale-105 shadow-lg z-20'
                        : inRange
                          ? 'bg-[#0C214A] text-white border-[#4FAAA7]/60 hover:bg-[#4FAAA7] hover:text-[#001237] z-10'
                          : 'bg-white/5 text-white/40 border-white/10 hover:text-white/80'
                    }`}
                  >
                    {vendor.code.replace('CVM-', '')} • {distanceKm}km
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[11px] text-white/70 border-t border-white/15 pt-2.5">
              <span>Click a pin to inspect stock</span>
              <Link href={protectedHref('/buyer/vendors', 'buyer')} className="font-bold text-[#D8F2F0] hover:underline inline-flex items-center gap-1">
                <BarChart3 className="w-3.5 h-3.5" /> Matrix
              </Link>
            </div>
          </div>
        }
      >
        <div className="max-w-md bg-white rounded-xl p-1 text-[#001237]">
          <DeliveryAddressPicker />
        </div>
      </PublicHeroFrame>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10">

      {/* ================================================================= */}
      {/* 1B. INTERACTIVE LIVE MAP: PIN ANY LOCATION & PICK CLOSEST VENDORS */}
      {/* ================================================================= */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold text-[#001237] flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#4FAAA7]" aria-hidden="true" />
              <span>Interactive Supplier Proximity Map — {selectedAddress.locality}, {selectedAddress.state}</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click anywhere on the map or drag the site pin to move your location, or click any supplier marker to inspect stock and request a quote.
            </p>
          </div>
          {pinFeedback && (
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#D8F2F0] text-[#001237]">
              {pinFeedback}
            </span>
          )}
        </div>
        <LocationVendorMap
          centerLat={selectedAddress.lat}
          centerLng={selectedAddress.lng}
          siteLabel={selectedAddress.locality}
          radiusKm={radiusKm}
          vendors={allEnriched.map((item) => ({
            vendor: item.vendor,
            distanceKm: item.distanceKm,
            inRange: item.distanceKm <= radiusKm,
            deliversHere: item.deliversHere,
            totalStockUnits: item.totalStockUnits,
          }))}
          selectedVendorId={expandedVendorId}
          interactivePin={true}
          heightClassName="h-[320px] sm:h-[360px]"
          onSelectCoordinates={handleMapPinChange}
          onSelectVendor={(id) => setExpandedVendorId(id)}
        />
      </section>

      {/* ================================================================= */}
      {/* 2. COMPACT SINGLE-ROW FILTER & RADIUS CONTROL BAR                 */}
      {/* ================================================================= */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[230px] flex-1 sm:flex-initial">
            <label htmlFor="vendor-ledger-search" className="sr-only">
              Filter suppliers by name, code, or locality
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              id="vendor-ledger-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, code, or locality..."
              className="w-full pl-9 pr-3 py-2 text-xs font-medium bg-[#F6F8FB] border border-slate-200 rounded-xl min-h-[40px]"
            />
          </div>

          <div className="flex flex-wrap items-center bg-[#F6F8FB] border border-slate-200 rounded-xl p-1 max-w-full" role="group" aria-label="Filter radius">
            {RADIUS_STEPS.map((km) => (
              <button
                key={km}
                type="button"
                onClick={() => setRadiusKm(km)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[36px] ${
                  radiusKm === km
                    ? 'bg-[#001237] text-white'
                    : 'text-slate-600 hover:text-[#001237]'
                }`}
              >
                {km}km
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 text-xs font-bold text-[#001237] cursor-pointer px-3 py-2 rounded-xl bg-[#F6F8FB] border border-slate-200 min-h-[40px]">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(e) => setVerifiedOnly(e.target.checked)}
              className="rounded"
            />
            <span>Verified only</span>
          </label>

          <select
            aria-label="Sort suppliers"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="px-3.5 py-2 text-xs font-bold bg-[#F6F8FB] border border-slate-200 rounded-xl text-[#001237] min-h-[40px]"
          >
            <option value="nearest">Sort: Nearest first</option>
            <option value="rating">Sort: Highest quality</option>
            <option value="response">Sort: Fastest reply</option>
          </select>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3. RANKED SUPPLIER LEDGER WITH EXPANDABLE LIVE STOCK INSPECTOR    */}
      {/* ================================================================= */}
      <section className="space-y-4">
        <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500">
          <span>{'// SUPPLIER LEDGER & LIVE STOCK INSPECTOR'}</span>
          <span>[ {filteredVendors.length} RESULT(S) ]</span>
        </div>

        {filteredVendors.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-3">
            <Store className="w-9 h-9 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-[#001237]">
              No matching suppliers within {radiusKm} km of {selectedAddress.locality}.
            </p>
            <button
              type="button"
              onClick={() => {
                setRadiusKm(50);
                setVerifiedOnly(false);
                setQuery('');
              }}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-[#001237] text-white"
            >
              Expand to 50 km &amp; Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {filteredVendors.map(
              ({ vendor, distanceKm, vendorOffers, deliversHere, totalStockUnits }, idx) => {
                const isExpanded = expandedVendorId === vendor.id;
                const m = vendor.metrics;
                return (
                  <div
                    key={vendor.id}
                    className={`rounded-3xl border transition-all overflow-hidden ${
                      isExpanded
                        ? 'bg-white border-[#001237] shadow-md'
                        : 'bg-white border-slate-200/90 hover:border-[#4FAAA7]'
                    }`}
                  >
                    {/* Main Horizontal Ledger Row */}
                    <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
                      {/* Col 1: Vendor Branded Icon + Rank + Identity */}
                      <div className="lg:col-span-4 flex items-start gap-3.5">
                        <div className="relative shrink-0">
                          {vendor.logoUrl ? (
                            <span className="w-12 h-12 rounded-2xl bg-white border border-slate-200 p-1.5 flex items-center justify-center shadow-2xs overflow-hidden">
                              <Image
                                src={vendor.logoUrl}
                                alt={`${vendor.name} brand icon`}
                                width={40}
                                height={40}
                                unoptimized
                                className="w-full h-full object-contain"
                              />
                            </span>
                          ) : (
                            <span className="w-12 h-12 rounded-2xl bg-[#EEF2F7] text-[#001237] font-mono text-sm font-bold flex items-center justify-center">
                              0{idx + 1}
                            </span>
                          )}
                          <span className="absolute -top-1.5 -left-1.5 px-1.5 py-0.5 rounded-md bg-[#001237] text-[#D8F2F0] font-mono text-[9px] font-bold">
                            0{idx + 1}
                          </span>
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] font-bold text-slate-500">
                              {vendor.code}
                            </span>
                            {vendor.verified ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#D8F2F0] text-[#001237]">
                                <ShieldCheck className="w-3 h-3" aria-hidden="true" /> Verified
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
                                <ShieldAlert className="w-3 h-3" aria-hidden="true" /> Pending
                              </span>
                            )}
                          </div>
                          <h2 className="text-base sm:text-lg font-semibold text-[#001237] leading-snug">
                            <Link href={`/vendors/${vendor.id}`} className="hover:text-[#3B68DE]">
                              {vendor.name}
                            </Link>
                          </h2>
                          <p className="text-xs text-slate-500 flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-[#4FAAA7] shrink-0" aria-hidden="true" />
                            <span>
                              {vendor.locality}, {vendor.state} •{' '}
                              <strong className="text-[#001237]">~{distanceKm} km</strong> straight-line
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Col 2: Performance Telemetry Columns */}
                      <div className="lg:col-span-5 grid grid-cols-3 gap-3 text-xs border-y lg:border-y-0 lg:border-x border-slate-100 py-3 lg:py-0 lg:px-5">
                        <div>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                            Quality
                          </span>
                          {m.qualityRating !== null ? (
                            <p className="font-bold text-[#001237] mt-0.5 inline-flex items-center gap-1">
                              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                              {m.qualityRating}/5
                              <span className="font-normal text-slate-400">({m.verifiedReviewsCount})</span>
                            </p>
                          ) : (
                            <p className="font-medium text-slate-500 mt-0.5">Unrated</p>
                          )}
                        </div>

                        <div>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                            On-Time
                          </span>
                          <p className="font-bold text-[#001237] mt-0.5">
                            {m.onTimeDeliveryRate !== null ? `${m.onTimeDeliveryRate}%` : '—'}
                          </p>
                          <span className="text-[10px] text-slate-400">
                            {m.completedOrders} orders
                          </span>
                        </div>

                        <div>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 block">
                            Listed Stock
                          </span>
                          <p className="font-bold text-[#001237] mt-0.5">
                            {vendorOffers.length} SKU(s)
                          </p>
                          <span className="text-[10px] text-slate-500">
                            {totalStockUnits} units avail.
                          </span>
                        </div>
                      </div>

                      {/* Col 3: Actions */}
                      <div className="lg:col-span-3 flex flex-wrap lg:justify-end items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setExpandedVendorId(isExpanded ? null : vendor.id)}
                          aria-expanded={isExpanded}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#EEF2F7] text-[#001237] hover:bg-[#D8F2F0] transition-colors min-h-[40px]"
                        >
                          <span>{isExpanded ? 'Hide Stock' : 'Inspect Stock'}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>

                        <Link
                          href={protectedHref(`/buyer/rfqs/new?vendorId=${vendor.id}`, 'buyer')}
                          className="inline-flex items-center gap-2.5 pl-3.5 pr-1.5 py-1.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D] group"
                        >
                          <span>Quote</span>
                          <span className="w-7 h-7 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90">
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                        </Link>
                      </div>
                    </div>

                    {/* Expandable Live Depot Inspector Drawer */}
                    {isExpanded && (
                      <div className="bg-[#F6F8FB] border-t border-slate-200 px-5 sm:px-6 py-5 space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex flex-wrap items-center gap-2">
                            {!deliversHere ? (
                              <StatusBadge label={`Does not deliver to ${selectedAddress.locality}`} tone="danger" icon="warn" />
                            ) : (
                              <StatusBadge label={`Delivers to ${selectedAddress.locality}`} tone="success" icon="truck" />
                            )}
                            {m.medianResponseHours !== null && (
                              <span className="inline-flex items-center gap-1 text-slate-600">
                                <Clock className="w-3.5 h-3.5 text-[#3B68DE]" />
                                Median reply: <strong>{m.medianResponseHours} hrs</strong>
                              </span>
                            )}
                            <span className="text-slate-500">• {vendor.contactPolicyNote}</span>
                          </div>
                          <Link
                            href={`/vendors/${vendor.id}`}
                            className="font-bold text-[#3B68DE] hover:underline"
                          >
                            Open Full Storefront →
                          </Link>
                        </div>

                        {/* Inline SKU Inventory Strip */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {vendorOffers.map((offer) => {
                            const product = products.find((p) => p.id === offer.productId);
                            const variant = product?.variants.find((v) => v.id === offer.variantId);
                            return (
                              <div
                                key={offer.id}
                                className="bg-white border border-slate-200 rounded-2xl p-3.5 flex flex-col justify-between gap-2.5 text-xs"
                              >
                                <div className="flex items-start gap-3">
                                  {product?.imageUrl && (
                                    <div className="relative w-16 h-12 rounded-xl overflow-hidden bg-[#EEF2F7] border border-slate-200 shrink-0">
                                      <Image
                                        src={product.imageUrl}
                                        alt={product.name}
                                        fill
                                        loading="lazy"
                                        unoptimized
                                        className="object-cover"
                                      />
                                    </div>
                                  )}
                                  <div className="min-w-0 flex-1 space-y-0.5">
                                    <div className="flex items-start justify-between gap-2">
                                      <p className="font-bold text-[#001237] leading-snug line-clamp-2">
                                        {product?.name}
                                      </p>
                                      <span className="font-extrabold text-[#001237] shrink-0">
                                        {formatNgn(offer.indicativeUnitPriceNgn)}
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-slate-500">{variant?.label}</p>
                                  </div>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                  <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                                    <Package className="w-3.5 h-3.5 text-emerald-600" />
                                    {offer.availableQty} avail. ({offer.reservedQty} res.)
                                  </span>
                                  <Link
                                    href={protectedHref(
                                      `/buyer/rfqs/new?productId=${offer.productId}&variantId=${offer.variantId}&vendorId=${vendor.id}&qty=50`,
                                      'buyer'
                                    )}
                                    className="font-bold text-[#3B68DE] hover:underline"
                                  >
                                    RFQ →
                                  </Link>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                          <Truck className="w-3.5 h-3.5 text-[#4FAAA7]" />
                          <span className="font-semibold text-[#001237]">Services:</span>
                          {vendor.servicesOffered.map((s) => (
                            <span key={s} className="px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-[11px]">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              }
            )}
          </div>
        )}
      </section>

      {/* ================================================================= */}
      {/* 4. SOFT-TEAL ARCHITECTURAL SUPPLIER ONBOARDING BAND               */}
      {/* ================================================================= */}
      <section className="rounded-[28px] bg-[#D8F2F0] text-[#001237] p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-2.5">
          <span className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-[#001237]/70">
            {'// SUPPLY THROUGH CIVORA'}
          </span>
          <h2 className="text-2xl sm:text-4xl font-medium tracking-[-0.03em] leading-tight">
            List your depot, manage live stock, and quote nearby construction sites.
          </h2>
          <p className="text-xs sm:text-sm text-[#001237]/80">
            Vendor registration and verification are subject to marketplace requirements.
          </p>
        </div>
        <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end justify-between gap-4">
          <div className="flex flex-wrap gap-3 text-xs font-semibold">
            {['Unique Vendor Code', 'Oversell-Safe Stock', 'Verified Order Reviews'].map((b) => (
              <span key={b} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#001237]" /> {b}
              </span>
            ))}
          </div>
          <Link
            href={protectedHref('/vendor', 'vendor')}
            className="inline-flex items-center gap-3.5 pl-5 pr-1.5 py-1.5 rounded-xl bg-[#001237] text-white text-sm font-bold hover:bg-[#18243D] group"
          >
            <span>Open Vendor Portal</span>
            <span className="w-9 h-9 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90">
              <Plus className="w-4 h-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>
      </div>
    </div>
  );
}
