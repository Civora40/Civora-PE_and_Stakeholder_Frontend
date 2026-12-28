'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, ArrowRight, Package, Store } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { VendorScorecard } from '@/components/ui/StockAndShipping';

export default function BrandDetailPage() {
  const params = useParams<{ id: string }>();
  const { brands, products, offers, vendors } = useMarketplace();
  const brand = brands.find((b) => b.id === params.id);

  if (!brand) {
    return (
      <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center">
        <p className="font-bold text-[#001237]">Brand not found</p>
        <Link href="/brands" className="text-xs font-semibold text-[#3B68DE] hover:underline">
          Back to Brands
        </Link>
      </div>
    );
  }

  const brandProducts = products.filter((p) => p.brandId === brand.id);
  const associatedVendorIds = Array.from(
    new Set(
      offers
        .filter((o) => brandProducts.some((p) => p.id === o.productId))
        .map((o) => o.vendorId)
    )
  );
  const associatedVendors = vendors.filter((v) => associatedVendorIds.includes(v.id));

  return (
    <div className="space-y-6">
      <Link href="/brands" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#001237]">
        <ArrowLeft className="w-4 h-4" /> Back to Brands
      </Link>

      <section className="bg-white border border-slate-200 rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#001237] text-white font-['Encode_Sans_Condensed',sans-serif] font-extrabold text-xl flex items-center justify-center shrink-0">
            {brand.code}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]">
                {brand.name}
              </h1>
              <StatusBadge
                label={brand.verifiedManufacturer ? 'Verified Manufacturer' : 'Custom Registry'}
                tone={brand.verifiedManufacturer ? 'success' : 'neutral'}
                icon={brand.verifiedManufacturer ? 'verified' : 'file'}
              />
            </div>
            <p className="text-xs font-semibold text-[#4FAAA7] mt-0.5">{brand.tagline}</p>
            <p className="text-sm text-slate-600 mt-2 max-w-2xl">{brand.description}</p>
            {!brand.assetApproved && (
              <p className="text-[11px] text-slate-500 mt-2">
                Identity asset status: Fallback monogram displayed until approved manufacturer logo asset is uploaded (D09).
              </p>
            )}
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#001237] flex items-center gap-2">
          <Package className="w-5 h-5 text-[#4FAAA7]" /> Products &amp; Packaging Variants ({brandProducts.length})
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {brandProducts.map((p) => (
            <div key={p.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col justify-between gap-3">
              <div>
                <h3 className="font-bold text-[#001237]">{p.name}</h3>
                <p className="text-xs text-slate-600 mt-1">{p.summary}</p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {p.variants.map((v) => (
                    <span key={v.id} className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[11px] font-medium">
                      {v.label}
                    </span>
                  ))}
                </div>
              </div>
              <Link href={`/products/${p.id}`} className="text-xs font-bold text-[#3B68DE] hover:underline inline-flex items-center gap-1">
                Inspect offers &amp; stock <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#001237] flex items-center gap-2">
          <Store className="w-5 h-5 text-[#4FAAA7]" /> Associated Sellers ({associatedVendors.length})
        </h2>
        {associatedVendors.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-6 text-xs text-slate-600">
            No active vendor stock offers listed for this brand yet. Buyers can still submit open RFQs.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {associatedVendors.map((v) => (
              <div key={v.id} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <Link href={`/vendors/${v.id}`} className="font-bold text-[#001237] hover:text-[#3B68DE]">
                    {v.name}
                  </Link>
                  <span className="text-xs text-slate-500">{v.locality}, {v.state}</span>
                </div>
                <VendorScorecard vendor={v} compact />
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
