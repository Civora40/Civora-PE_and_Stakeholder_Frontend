'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useSearchParams } from 'next/navigation';
import {
  Search,
  MapPin,
  Plus,
  PlusCircle,
  AlertTriangle,
  Package,
  Award,
  Store,
  CheckCircle2,
  X,
  SlidersHorizontal,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { calculateStraightLineKm, formatNgn } from '@/lib/mock-data/fixtures';
import { DeliveryAddressPicker } from '@/components/ui/DeliveryAddressPicker';
import { ShippingEstimate, StockIndicator, VendorScorecard } from '@/components/ui/StockAndShipping';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PublicHeroFrame } from '@/components/layout/PublicHeroFrame';
import { ProductCategory } from '@/types';

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Cement & Binders',
  'Waterproofing & Admixtures',
  'Reinforcement & Steel',
  'Aggregates & Sand',
  'Equipment & Services',
  'Others',
];

const RADIUS_PRESETS = [5, 10, 25, 50, 100];

const PRODUCT_IMAGES = [
  '/images/structural_facade.jpg',
  '/images/hero_tower.jpg',
  '/images/architectural_model.jpg',
  '/images/curved_glass_facade.jpg',
  '/images/skyline_telemetry.jpg',
];

function ShopCatalogueInner() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const initialRadius = Math.max(1, Number(searchParams.get('radius')) || 10);
  const initialTab =
    searchParams.get('tab') === 'vendors'
      ? 'vendors'
      : searchParams.get('tab') === 'brands'
        ? 'brands'
        : 'products';
  const paramCategory = searchParams.get('category') as ProductCategory | null;
  const initialCategory: 'All' | ProductCategory =
    paramCategory && CATEGORIES.includes(paramCategory) ? paramCategory : 'All';
  const openCustomInitially = searchParams.get('custom') === 'true';

  const {
    selectedAddress,
    products,
    brands,
    vendors,
    offers,
    addCustomProduct,
    protectedHref,
  } = useMarketplace();

  const [query, setQuery] = useState(initialQ);
  const [requestedQty, setRequestedQty] = useState<number>(200);
  const [radiusKm, setRadiusKm] = useState<number>(initialRadius);
  const [customRadius, setCustomRadius] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>(initialCategory);
  const [activeTab, setActiveTab] = useState<'products' | 'brands' | 'vendors'>(initialTab);
  const [sortBy, setSortBy] = useState<'nearest' | 'cost' | 'rating' | 'speed'>('nearest');

  const [showCustomModal, setShowCustomModal] = useState(openCustomInitially);
  const [customName, setCustomName] = useState('');
  const [customUnitWeight, setCustomUnitWeight] = useState('2');
  const [customUom, setCustomUom] = useState('tub');
  const [customSpec, setCustomSpec] = useState('');
  const [customSavedMsg, setCustomSavedMsg] = useState<string | null>(null);

  const vendorDistances = useMemo(() => {
    const map: Record<string, number> = {};
    for (const v of vendors) {
      map[v.id] = calculateStraightLineKm(selectedAddress.lat, selectedAddress.lng, v.lat, v.lng);
    }
    return map;
  }, [vendors, selectedAddress]);

  const enrichedProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products
      .filter((p) => {
        if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
        if (!q) return true;
        const brand = brands.find((b) => b.id === p.brandId);
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q) ||
          (brand && brand.name.toLowerCase().includes(q)) ||
          p.variants.some((v) => v.label.toLowerCase().includes(q))
        );
      })
      .map((p) => {
        const brand = brands.find((b) => b.id === p.brandId);
        const productOffers = offers.filter((o) => o.productId === p.id);
        const offersWithinRadius = productOffers.filter(
          (o) => (vendorDistances[o.vendorId] ?? 999) <= radiusKm
        );
        const nearestOffer = [...productOffers].sort(
          (a, b) => (vendorDistances[a.vendorId] ?? 999) - (vendorDistances[b.vendorId] ?? 999)
        )[0];
        const minDistance = nearestOffer ? vendorDistances[nearestOffer.vendorId] : 999;
        const minEstCost = offersWithinRadius
          .filter((o) => o.indicativeUnitPriceNgn !== null)
          .reduce<number | null>((min, o) => {
            const total = (o.indicativeUnitPriceNgn || 0) * requestedQty + (o.shippingEstimateNgn || 0);
            return min === null ? total : Math.min(min, total);
          }, null);
        const bestRating = offersWithinRadius.reduce((max, o) => {
          const v = vendors.find((vn) => vn.id === o.vendorId);
          return Math.max(max, v?.metrics.qualityRating ?? 0);
        }, 0);
        const fastestDays = offersWithinRadius.reduce(
          (min, o) => Math.min(min, o.estimatedLeadTimeDays),
          99
        );

        return {
          product: p,
          brand,
          productOffers,
          offersWithinRadius,
          nearestOffer,
          minDistance,
          minEstCost,
          bestRating,
          fastestDays,
        };
      })
      .sort((a, b) => {
        if (sortBy === 'nearest') return a.minDistance - b.minDistance;
        if (sortBy === 'cost') return (a.minEstCost ?? 1e12) - (b.minEstCost ?? 1e12);
        if (sortBy === 'rating') return b.bestRating - a.bestRating;
        return a.fastestDays - b.fastestDays;
      });
  }, [products, brands, offers, vendors, vendorDistances, query, selectedCategory, radiusKm, requestedQty, sortBy]);

  const outsideRadiusVendorsCount = useMemo(
    () => vendors.filter((v) => vendorDistances[v.id] > radiusKm && vendorDistances[v.id] <= 25).length,
    [vendors, vendorDistances, radiusKm]
  );

  const duplicateSuggestion = useMemo(() => {
    const n = customName.trim().toLowerCase();
    if (n.length < 3) return null;
    return products.find(
      (p) =>
        p.name.toLowerCase().includes(n) ||
        (n.includes('waterproof') && p.id === 'prod-waterproof-2kg')
    );
  }, [customName, products]);

  const handleSaveCustomProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const weightNum = Number(customUnitWeight) || undefined;
    const created = addCustomProduct({
      name: customName.trim(),
      brandId: 'brand-custom',
      category: 'Others',
      summary: `Custom site-specified material (${weightNum ? `${weightNum} kg ` : ''}${customUom}).`,
      technicalSpec:
        customSpec.trim() || 'Buyer-specified technical requirement pending catalogue verification.',
      standardRef: 'Buyer Custom Spec',
      variants: [
        {
          id: `var-custom-${Date.now()}`,
          label: weightNum ? `${weightNum} kg ${customUom} (Custom)` : `Custom ${customUom}`,
          unitWeightKg: weightNum,
          unitOfMeasure: customUom,
          isCustom: true,
          skuSpec: customSpec.trim() || 'Custom packaging',
        },
      ],
    });
    setCustomSavedMsg(
      `"${created.name}" saved for immediate RFQ use (Pending shared catalogue moderation).`
    );
    setCustomName('');
    setCustomSpec('');
    setShowCustomModal(false);
    setSelectedCategory('All');
  };

  return (
    <div className="w-full pb-12">
      <PublicHeroFrame
        imageSrc="/images/curved_glass_facade.jpg"
        imageAlt="Civora Construction Materials Catalogue"
        eyebrow="Product-First Construction Catalogue"
        titleLine1="Browse Materials."
        titleLine2="Compare Stock Nearby."
        subtitle={
          <>
            Filter verified building materials, packaging variants, manufacturer brands, and nearby depots around{' '}
            <strong className="text-white">{selectedAddress.locality}</strong>.
          </>
        }
        metaLeft="[ PREVIEW CATALOGUE DATA ]"
        metaRight={`[ RADIUS: ${radiusKm} KM STRAIGHT-LINE ]`}
      >
        {/* Integrated Search & Filter Bar inside Hero */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 text-[#001237] grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-end shadow-xl">
          <div className="lg:col-span-4">
            <label htmlFor="shop-search" className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-500 mb-1.5">
              Material, Brand or Variant
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input
                id="shop-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Cement 50 kg, Sika 2 kg, Y16 rebar..."
                className="w-full h-[44px] pl-9 pr-3 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4FAAA7]"
              />
            </div>
          </div>

          <div className="lg:col-span-4 min-w-0">
            <span className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-500 mb-1.5">
              Delivery Location
            </span>
            <div className="h-[44px] px-3 bg-[#F6F8FB] border border-slate-200 rounded-xl flex items-center min-w-0">
              <DeliveryAddressPicker compact />
            </div>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="shop-qty" className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-500 mb-1.5">
              Target Qty
            </label>
            <input
              id="shop-qty"
              type="number"
              min={1}
              value={requestedQty}
              onChange={(e) => setRequestedQty(Math.max(1, Number(e.target.value) || 1))}
              className="w-full h-[44px] px-3 text-sm font-bold bg-[#F6F8FB] border border-slate-200 rounded-xl focus:bg-white"
            />
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="shop-sort" className="block text-[11px] font-mono font-bold uppercase tracking-[0.1em] text-slate-500 mb-1.5">
              Sort By
            </label>
            <select
              id="shop-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="w-full h-[44px] px-3 text-xs font-bold bg-[#F6F8FB] border border-slate-200 rounded-xl focus:bg-white"
            >
              <option value="nearest">Nearest first</option>
              <option value="cost">Lowest est. cost</option>
              <option value="rating">Highest rating</option>
              <option value="speed">Fastest lead</option>
            </select>
          </div>
        </div>
      </PublicHeroFrame>

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10">

      {customSavedMsg && (
        <div role="status" className="flex items-center justify-between gap-3 bg-[#D8F2F0] border border-[#4FAAA7] text-[#001237] rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{customSavedMsg}</span>
          </div>
          <button type="button" onClick={() => setCustomSavedMsg(null)} aria-label="Dismiss" className="p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Explicit Radius Expansion Banner */}
      {radiusKm < 25 && outsideRadiusVendorsCount > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#D8F2F0] border border-[#4FAAA7]/60 rounded-2xl px-5 py-4">
          <div className="flex items-start gap-2.5 text-xs sm:text-sm text-[#001237]">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong>Radius limited to {radiusKm} km around {selectedAddress.locality}:</strong>{' '}
              {outsideRadiusVendorsCount} additional supplier(s) exist within 25 km. Civora never expands your search radius silently.
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setRadiusKm(25);
              setCustomRadius('');
            }}
            className="inline-flex items-center gap-2.5 pl-4 pr-1.5 py-1.5 rounded-xl bg-[#001237] text-white text-xs font-bold shrink-0 group"
          >
            <span>Expand to 25 km</span>
            <span className="w-7 h-7 rounded-lg bg-white text-[#001237] flex items-center justify-center transition-transform group-hover:rotate-90">
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      )}

      {/* Section Micro-Header */}
      <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500">
        <span>{'// CATALOGUE RESULTS'}</span>
        <span>[ 02 ]</span>
      </div>

      {/* 2-Column Sidebar + Ferrovant Stone Card Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-3 bg-white border border-slate-200/80 rounded-3xl p-5 space-y-6 lg:sticky lg:top-24">
          <div className="space-y-2">
            <h2 className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-slate-500">
              Categories
            </h2>
            <ul className="space-y-1">
              {CATEGORIES.map((cat) => {
                const count =
                  cat === 'All'
                    ? products.length
                    : products.filter((p) => p.category === cat).length;
                const active = selectedCategory === cat;
                return (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setActiveTab('products');
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#001237] text-white'
                          : 'text-slate-700 hover:bg-[#EEF2F7]'
                      }`}
                    >
                      <span className="truncate">{cat === 'All' ? 'All Products' : cat}</span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold ${
                          active ? 'bg-[#D8F2F0] text-[#001237]' : 'bg-[#EEF2F7] text-slate-600'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-slate-200/80">
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-mono font-bold uppercase tracking-[0.14em] text-slate-500 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5" /> Radius
              </h2>
              <span className="text-[10px] text-slate-400">Straight-line</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {RADIUS_PRESETS.map((km) => (
                <button
                  key={km}
                  type="button"
                  onClick={() => {
                    setRadiusKm(km);
                    setCustomRadius('');
                  }}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border ${
                    radiusKm === km && !customRadius
                      ? 'bg-[#001237] text-white border-[#001237]'
                      : 'bg-[#F6F8FB] text-slate-700 border-slate-200 hover:border-[#001237]'
                  }`}
                >
                  {km} km
                </button>
              ))}
            </div>
            <input
              type="number"
              min={1}
              max={500}
              aria-label="Custom radius in km"
              placeholder="Custom km..."
              value={customRadius}
              onChange={(e) => {
                setCustomRadius(e.target.value);
                const num = Number(e.target.value);
                if (num > 0) setRadiusKm(num);
              }}
              className="w-full px-3 py-2 text-xs bg-[#F6F8FB] border border-slate-200 rounded-xl"
            />
          </div>

          <div className="pt-4 border-t border-slate-200/80 space-y-2.5">
            <p className="text-xs text-slate-600">
              Need an unlisted material or custom weight (e.g. 2 kg tub)?
            </p>
            <button
              type="button"
              onClick={() => setShowCustomModal(true)}
              className="w-full inline-flex items-center justify-between pl-4 pr-1.5 py-1.5 rounded-xl bg-[#D8F2F0] hover:bg-[#4FAAA7] text-[#001237] text-xs font-bold transition-colors group"
            >
              <span>Register Custom Item</span>
              <span className="w-7 h-7 rounded-lg bg-[#001237] text-white flex items-center justify-center transition-transform group-hover:rotate-90">
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </span>
            </button>
          </div>
        </aside>

        <div className="lg:col-span-9 space-y-5">
          {/* Tabs */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1" role="tablist">
              {(
                [
                  { id: 'products', label: `Products (${enrichedProducts.length})`, icon: Package },
                  { id: 'brands', label: `Brands (${brands.length})`, icon: Award },
                  { id: 'vendors', label: `Vendors (${vendors.length})`, icon: Store },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === t.id}
                    onClick={() => setActiveTab(t.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
                      activeTab === t.id
                        ? 'bg-[#001237] text-white'
                        : 'text-slate-600 hover:text-[#001237]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.label}</span>
                  </button>
                );
              })}
            </div>
            <Link href={protectedHref('/buyer/vendors', 'buyer')} className="text-xs font-bold text-[#3B68DE] hover:underline">
              Compare vendors side by side →
            </Link>
          </div>

          {activeTab === 'products' && (
            <>
              {enrichedProducts.length === 0 ? (
                <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-3">
                  <Package className="w-10 h-10 text-slate-300 mx-auto" />
                  <h3 className="text-base font-bold text-[#001237]">No matching materials found</h3>
                  <p className="text-xs text-slate-600 max-w-md mx-auto">
                    Clear your filters or register a custom material under Others to use immediately in an RFQ.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowCustomModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-[#001237] text-white"
                  >
                    <PlusCircle className="w-4 h-4" /> Register Custom Material
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {enrichedProducts.map(
                    ({ product, brand, offersWithinRadius, productOffers, minDistance, nearestOffer }, idx) => (
                      <article
                        key={product.id}
                        className="group bg-[#EEF2F7] rounded-3xl p-4 flex flex-col justify-between gap-4 hover:bg-[#E5ECF5] transition-colors"
                      >
                        <div className="space-y-3.5">
                          {/* Ferrovant Inset Media Card */}
                          <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-white border border-slate-200/70">
                            <Image
                              src={product.imageUrl || PRODUCT_IMAGES[idx % PRODUCT_IMAGES.length]}
                              alt={product.name}
                              fill
                              loading="lazy"
                              unoptimized
                              className="object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#001237]/75 via-transparent to-transparent" />
                            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white text-[#001237] text-[10px] font-mono font-bold shadow-xs">
                              {brand?.code || 'CST'}
                            </span>
                            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-[#D8F2F0] text-[#001237] text-[10px] font-bold shadow-xs">
                              {product.variants[0]?.label}
                            </span>
                            <span className="absolute bottom-2.5 left-3 text-[11px] font-semibold text-white/95 inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#4FAAA7]" />
                              {offersWithinRadius.length > 0
                                ? `${offersWithinRadius.length} in ${radiusKm} km (~${minDistance} km)`
                                : productOffers.length > 0
                                  ? `Nearest ~${minDistance} km`
                                  : 'Custom spec'}
                            </span>
                          </div>

                          <div className="px-1 space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-base font-semibold tracking-[-0.01em] text-[#001237] leading-snug">
                                <Link href={`/products/${product.id}?qty=${requestedQty}`} className="hover:text-[#3B68DE]">
                                  {product.name}
                                </Link>
                              </h3>
                            </div>
                            <p className="text-sm font-extrabold text-[#001237]">
                              {nearestOffer
                                ? formatNgn(nearestOffer.indicativeUnitPriceNgn)
                                : 'Quote required'}
                            </p>
                            {nearestOffer && (
                              <StockIndicator offer={nearestOffer} requestedQty={requestedQty} />
                            )}
                          </div>
                        </div>

                        <div className="pt-3 border-t border-slate-300/60 px-1 flex items-center justify-between gap-2">
                          <Link
                            href={protectedHref(`/buyer/rfqs/new?productId=${product.id}&qty=${requestedQty}`, 'buyer')}
                            className="text-xs font-bold text-[#001237] hover:text-[#3B68DE]"
                          >
                            Draft RFQ
                          </Link>
                          <Link
                            href={`/products/${product.id}?qty=${requestedQty}`}
                            className="inline-flex items-center gap-2 pl-3.5 pr-1.5 py-1 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
                          >
                            <span>Inspect</span>
                            <span className="w-7 h-7 rounded-lg bg-white text-[#001237] flex items-center justify-center">
                              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            </span>
                          </Link>
                        </div>
                      </article>
                    )
                  )}
                </div>
              )}
            </>
          )}

          {activeTab === 'brands' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {brands.map((brand, idx) => {
                const count = products.filter((p) => p.brandId === brand.id).length;
                return (
                  <Link
                    key={brand.id}
                    href={`/brands/${brand.id}`}
                    className="group bg-[#EEF2F7] rounded-3xl p-5 flex flex-col justify-between gap-4 hover:bg-[#E5ECF5] transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="px-3 py-1 rounded-md bg-white text-[#001237] font-mono text-xs font-bold">
                          0{idx + 1} • {brand.code}
                        </span>
                        <StatusBadge
                          label={brand.verifiedManufacturer ? 'Verified Brand' : 'Custom'}
                          tone={brand.verifiedManufacturer ? 'success' : 'neutral'}
                        />
                      </div>
                      <h3 className="text-lg font-semibold text-[#001237]">{brand.name}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{brand.description}</p>
                    </div>
                    <div className="pt-3 border-t border-slate-300/60 flex items-center justify-between text-xs font-bold text-[#001237]">
                      <span>{count} product line(s)</span>
                      <span className="w-8 h-8 rounded-lg bg-[#001237] text-white flex items-center justify-center transition-transform group-hover:rotate-90">
                        <Plus className="w-4 h-4" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}

          {activeTab === 'vendors' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {vendors
                .slice()
                .sort((a, b) => vendorDistances[a.id] - vendorDistances[b.id])
                .map((vendor) => {
                  const dist = vendorDistances[vendor.id];
                  const deliversHere = !vendor.excludedLocalities.includes(selectedAddress.locality);
                  return (
                    <div key={vendor.id} className="bg-white border border-slate-200 rounded-3xl p-5 space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {vendor.logoUrl && (
                            <span className="w-11 h-11 rounded-xl bg-[#F6F8FB] border border-slate-200 p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
                              <Image
                                src={vendor.logoUrl}
                                alt={`${vendor.name} brand icon`}
                                width={36}
                                height={36}
                                unoptimized
                                className="w-full h-full object-contain"
                              />
                            </span>
                          )}
                          <div>
                            <Link href={`/vendors/${vendor.id}`} className="font-bold text-[#001237] hover:text-[#3B68DE]">
                              {vendor.name}
                            </Link>
                            <p className="text-xs text-slate-600 mt-0.5">
                              {vendor.locality}, {vendor.state} • <strong>~{dist} km</strong> straight-line
                            </p>
                          </div>
                        </div>
                        {!deliversHere ? (
                          <StatusBadge label={`No delivery to ${selectedAddress.locality}`} tone="danger" icon="warn" />
                        ) : dist <= radiusKm ? (
                          <StatusBadge label={`Within ${radiusKm} km`} tone="success" icon="check" />
                        ) : (
                          <StatusBadge label={`Outside ${radiusKm} km`} tone="warning" icon="clock" />
                        )}
                      </div>
                      <VendorScorecard vendor={vendor} />
                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                        <ShippingEstimate
                          amountNgn={offers.find((o) => o.vendorId === vendor.id)?.shippingEstimateNgn ?? null}
                          basis={offers.find((o) => o.vendorId === vendor.id)?.shippingBasis ?? 'quote_required'}
                          distanceKm={dist}
                        />
                        <Link
                          href={`/vendors/${vendor.id}`}
                          className="inline-flex items-center gap-2 pl-3.5 pr-1.5 py-1 rounded-xl bg-[#001237] text-white font-bold"
                        >
                          <span>Storefront</span>
                          <span className="w-7 h-7 rounded-lg bg-white text-[#001237] flex items-center justify-center">
                            <Plus className="w-3.5 h-3.5" />
                          </span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      </div>

      {/* Custom Material ("Others") Registration Modal */}
      {showCustomModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shop-custom-material-title"
        >
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h2 id="shop-custom-material-title" className="text-xl font-semibold text-[#001237]">
                Register Custom Material (Others)
              </h2>
              <button
                type="button"
                onClick={() => setShowCustomModal(false)}
                aria-label="Close dialog"
                className="p-2 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Enter a custom product or packaging size (e.g., 2 kg waterproofing tub) to use immediately in your Draft/RFQ while moderation reviews it for shared reuse (D05).
            </p>
            <form onSubmit={handleSaveCustomProduct} className="space-y-3.5">
              <div>
                <label htmlFor="shop-custom-name" className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Standardized material name *
                </label>
                <input
                  id="shop-custom-name"
                  required
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. Crystalline Waterproofing Compound (2 kg)"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl"
                />
                {duplicateSuggestion && (
                  <p className="mt-1.5 text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                    <strong>Possible existing match:</strong>{' '}
                    <Link href={`/products/${duplicateSuggestion.id}`} className="underline font-semibold">
                      {duplicateSuggestion.name}
                    </Link>
                  </p>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="shop-custom-weight" className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Package weight (kg)
                  </label>
                  <input
                    id="shop-custom-weight"
                    type="number"
                    min={0.1}
                    step="0.1"
                    value={customUnitWeight}
                    onChange={(e) => setCustomUnitWeight(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label htmlFor="shop-custom-uom" className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Unit / Packaging *
                  </label>
                  <select
                    id="shop-custom-uom"
                    value={customUom}
                    onChange={(e) => setCustomUom(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl"
                  >
                    <option value="tub">tub</option>
                    <option value="bag">bag</option>
                    <option value="pail">pail</option>
                    <option value="drum">drum</option>
                    <option value="length">length</option>
                    <option value="litre">litre</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="shop-custom-spec" className="block text-[11px] font-mono font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Technical specification
                </label>
                <textarea
                  id="shop-custom-spec"
                  rows={2}
                  value={customSpec}
                  onChange={(e) => setCustomSpec(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2.5 pl-4 pr-1.5 py-1.5 rounded-xl bg-[#001237] text-white text-xs font-bold"
                >
                  <span>Save &amp; Use in RFQ</span>
                  <span className="w-7 h-7 rounded-lg bg-white text-[#001237] flex items-center justify-center">
                    <Plus className="w-3.5 h-3.5" />
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default function ShopCataloguePage() {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-slate-500">Loading catalogue...</div>}>
      <ShopCatalogueInner />
    </Suspense>
  );
}
