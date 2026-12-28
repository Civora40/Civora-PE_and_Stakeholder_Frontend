'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Info, Star } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { VendorScorecard } from '@/components/ui/StockAndShipping';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function VendorPerformancePage() {
  const { vendors, reviews } = useMarketplace();
  const vendor = vendors.find((v) => v.id === 'vnd-lagos-core')!;
  const myReviews = reviews.filter((r) => r.vendorId === vendor.id);

  return (
    <div className="space-y-6">
      <Link href="/vendor" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#001237]">
        <ArrowLeft className="w-4 h-4" /> Back to Vendor Workbench
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]">
          Performance &amp; Reliability Metrics ({vendor.code})
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Transparent event-based components and counts derived strictly from verified platform orders (R13, D08).
        </p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-950 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#3B68DE] shrink-0 mt-0.5" />
        <span>
          <strong>Metric Governance (D08):</strong> Component rates and raw counts are displayed directly. Weighted composite scores are withheld until stakeholder approval in Phase 05, and direct metric editing is disabled for all roles.
        </span>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl p-6">
        <VendorScorecard vendor={vendor} />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#001237]">Verified Buyer Reviews ({myReviews.length})</h2>
        <div className="space-y-3">
          {myReviews.map((rev) => (
            <div key={rev.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#001237]">{rev.buyerName}</span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-slate-500">{rev.orderNumber}</span>
                  <StatusBadge label={rev.moderationStatus} tone={rev.moderationStatus === 'published' ? 'success' : 'warning'} />
                </div>
              </div>
              <div className="flex gap-4 text-slate-700">
                <span className="inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" /> Quality: <strong>{rev.qualityScore}/5</strong>
                </span>
                <span>Speed: <strong>{rev.speedScore}/5</strong></span>
                <span>Communication: <strong>{rev.communicationScore}/5</strong></span>
              </div>
              <p className="text-slate-700">{rev.comment}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
