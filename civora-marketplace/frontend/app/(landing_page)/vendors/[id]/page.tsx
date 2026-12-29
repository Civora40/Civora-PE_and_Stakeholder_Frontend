'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams } from 'next/navigation';
import { ArrowLeft, MapPin, Phone, Star, Truck, Package } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { calculateStraightLineKm, formatNgn } from '@/lib/mock-data/fixtures';
import { StockIndicator, VendorScorecard } from '@/components/ui/StockAndShipping';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function VendorStorefrontPage() {
  const params = useParams<{ id: string }>();
  const { vendors, offers, products, reviews, selectedAddress, protectedHref } = useMarketplace();

  const vendor = vendors.find((v) => v.id === params.id);
  if (!vendor) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
        <p className="font-bold text-[#001237]">Vendor storefront not found</p>
        <Link href="/" className="text-xs font-semibold text-[#3B68DE] hover:underline">
          Back to Discovery
        </Link>
      </div>
    );
  }

  const distanceKm = calculateStraightLineKm(
    selectedAddress.lat,
    selectedAddress.lng,
    vendor.lat,
    vendor.lng
  );
  const deliversHere = !vendor.excludedLocalities.includes(selectedAddress.locality);
  const vendorOffers = offers.filter((o) => o.vendorId === vendor.id);
  const vendorReviews = reviews.filter((r) => r.vendorId === vendor.id);

  return (
    <div className="space-y-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#001237]">
        <ArrowLeft className="w-4 h-4" /> Back to Discovery
      </Link>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            {vendor.logoUrl && (
              <span className="w-16 h-16 rounded-2xl bg-[#F6F8FB] border border-slate-200 p-2 flex items-center justify-center shrink-0 shadow-2xs overflow-hidden">
                <Image
                  src={vendor.logoUrl}
                  alt={`${vendor.name} brand icon`}
                  width={48}
                  height={48}
                  unoptimized
                  className="w-full h-full object-contain"
                />
              </span>
            )}
            <div className="space-y-1.5">
              <h1 className="text-2xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]">
                {vendor.name}
              </h1>
              <p className="text-xs text-slate-600 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#4FAAA7]" />
                {vendor.address} • <strong>~{distanceKm} km</strong> straight-line from {selectedAddress.locality}
              </p>
              <p className="text-xs text-slate-600 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#3B68DE]" />
                {vendor.contactPolicyNote}
              </p>
            </div>
          </div>
          {!deliversHere ? (
            <StatusBadge label={`Does not deliver to ${selectedAddress.locality}`} tone="danger" icon="warn" />
          ) : (
            <StatusBadge label={`Delivers to ${selectedAddress.locality}`} tone="success" icon="truck" />
          )}
        </div>

        <VendorScorecard vendor={vendor} />

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <span className="text-xs font-semibold text-slate-600 inline-flex items-center gap-1">
            <Truck className="w-3.5 h-3.5 text-[#4FAAA7]" /> Services:
          </span>
          {vendor.servicesOffered.map((s) => (
            <span key={s} className="px-2.5 py-0.5 rounded-full text-xs bg-slate-100 text-slate-700 font-medium">
              {s}
            </span>
          ))}
        </div>
      </section>

      {/* Catalogue & Stock */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#001237] flex items-center gap-2">
          <Package className="w-5 h-5 text-[#4FAAA7]" /> Listed Materials &amp; Current Stock ({vendorOffers.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {vendorOffers.map((offer) => {
            const product = products.find((p) => p.id === offer.productId);
            const variant = product?.variants.find((v) => v.id === offer.variantId);
            return (
              <div key={offer.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-3">
                <div className="space-y-2.5">
                  {product?.imageUrl && (
                    <div className="relative aspect-[16/8] rounded-xl overflow-hidden bg-[#EEF2F7] border border-slate-200">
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
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-bold text-[#001237] text-sm">{product?.name}</h3>
                      <p className="text-xs text-slate-500">{variant?.label}</p>
                    </div>
                    <span className="text-sm font-extrabold text-[#001237]">
                      {formatNgn(offer.indicativeUnitPriceNgn)}
                    </span>
                  </div>
                  <StockIndicator offer={offer} />
                </div>
                <Link
                  href={protectedHref(
                    `/buyer/rfqs/new?productId=${offer.productId}&variantId=${offer.variantId}&vendorId=${vendor.id}&qty=50`,
                    'buyer'
                  )}
                  className="inline-flex items-center justify-center px-3 py-2 rounded-lg text-xs font-bold bg-[#001237] text-white hover:bg-[#18243D]"
                >
                  Request Quote from {vendor.code}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Verified Buyer Reviews */}
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#001237]">
          Verified Buyer Reviews ({vendorReviews.length})
        </h2>
        {vendorReviews.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 text-xs text-slate-600">
            No verified buyer reviews yet. Only buyers with confirmed completed deliveries can submit reviews (R13).
          </div>
        ) : (
          <div className="space-y-3">
            {vendorReviews.map((rev) => (
              <div key={rev.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#001237]">{rev.buyerName}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-slate-500">{rev.orderNumber}</span>
                    <StatusBadge
                      label={rev.moderationStatus === 'published' ? 'Verified Order' : 'Moderation Pending'}
                      tone={rev.moderationStatus === 'published' ? 'success' : 'warning'}
                    />
                  </div>
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-slate-700">
                  <span className="inline-flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> Quality: <strong>{rev.qualityScore}/5</strong>
                  </span>
                  <span>Speed: <strong>{rev.speedScore}/5</strong></span>
                  <span>Communication: <strong>{rev.communicationScore}/5</strong></span>
                </div>
                <p className="text-xs text-slate-700">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
