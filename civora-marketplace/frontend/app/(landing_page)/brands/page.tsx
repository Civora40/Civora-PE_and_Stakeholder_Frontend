'use client';

import React from 'react';
import Link from 'next/link';
import { Plus, Award } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PublicHeroFrame } from '@/components/layout/PublicHeroFrame';

export default function BrandsDirectoryPage() {
  const { brands, products, offers } = useMarketplace();

  return (
    <div className="w-full pb-12">
      <PublicHeroFrame
        imageSrc="/images/curved_glass_facade.jpg"
        imageAlt="Construction manufacturer brands directory"
        eyebrow="Manufacturer Registry"
        titleLine1="Explore Brands."
        titleLine2="Compare Associated Sellers."
        subtitle="Manufacturer brands are distinct from vendors (R07). Select a brand to inspect its specifications, packaging variants, and verified sellers carrying stock."
        metaLeft="[ FALLBACK MONOGRAMS PENDING LOGO RIGHTS — D09 ]"
        metaRight={`[ ${brands.length} REGISTERED BRANDS ]`}
      />

      <div className="max-w-[1240px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10">

      <div className="border-t border-slate-200 pt-4 flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500">
        <span>{'// MANUFACTURER BRANDS'}</span>
        <span>[ 02 ]</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {brands.map((brand, idx) => {
          const brandProducts = products.filter((p) => p.brandId === brand.id);
          const sellerCount = new Set(
            offers
              .filter((o) => brandProducts.some((p) => p.id === o.productId))
              .map((o) => o.vendorId)
          ).size;

          return (
            <Link
              key={brand.id}
              href={`/brands/${brand.id}`}
              className="group bg-[#EEF2F7] hover:bg-[#E5ECF5] rounded-3xl p-5 flex flex-col justify-between gap-5 transition-colors"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-11 h-11 rounded-xl bg-[#001237] text-[#D8F2F0] font-['Encode_Sans_Condensed',sans-serif] font-extrabold text-sm flex items-center justify-center">
                      {brand.code}
                    </span>
                    <span className="text-xs font-mono text-slate-500">0{idx + 1}</span>
                  </div>
                  <StatusBadge
                    label={brand.verifiedManufacturer ? 'Verified Brand' : 'Buyer Custom'}
                    tone={brand.verifiedManufacturer ? 'success' : 'neutral'}
                    icon={brand.verifiedManufacturer ? 'verified' : 'file'}
                  />
                </div>
                <div>
                  <h2 className="text-xl font-semibold tracking-[-0.02em] text-[#001237]">
                    {brand.name}
                  </h2>
                  <p className="text-xs font-semibold text-[#4FAAA7] mt-0.5">{brand.tagline}</p>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">{brand.description}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-300/60 flex items-center justify-between text-xs">
                <span className="text-slate-700 font-semibold inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#4FAAA7]" aria-hidden="true" />
                  {brandProducts.length} product(s) • {sellerCount} seller(s)
                </span>
                <span className="w-8 h-8 rounded-lg bg-[#001237] text-white flex items-center justify-center transition-transform group-hover:rotate-90">
                  <Plus className="w-4 h-4" aria-hidden="true" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>
      </div>
    </div>
  );
}
