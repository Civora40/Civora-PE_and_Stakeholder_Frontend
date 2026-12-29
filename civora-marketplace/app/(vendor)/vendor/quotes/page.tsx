'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Receipt, Clock, ArrowRight } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  EmptyState,
  formatNgn,
  formatWatDate,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function VendorQuotationsPage() {
  const { rfqs } = useMarketplace();
  const vendorId = 'vnd-lagos-core';
  const [filter, setFilter] = useState<'all' | 'submitted' | 'accepted' | 'rejected'>('all');

  const myQuotes = rfqs.flatMap((rfq) =>
    rfq.quotes
      .filter((q) => q.vendorId === vendorId)
      .map((quote) => ({
        rfq,
        quote,
        requestedQty: rfq.items.reduce((sum, i) => sum + i.quantity, 0),
        unit: rfq.items[0]?.unitOfMeasure || 'units',
      }))
  );

  const visible = myQuotes.filter((row) => filter === 'all' || row.quote.status === filter);

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Overview', href: '/vendor' }, { label: 'Quotations' }]}
        title="Sent quotations"
        subtitle="Track all quotations submitted by your yard. Sent quotes are immutable; revisions follow approved RFQ versioning."
        primaryAction={
          <Link
            href="/vendor/rfqs"
            className="px-4 py-2.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
          >
            Open Incoming RFQs
          </Link>
        }
      />

      <div className="flex flex-wrap gap-2">
        {(['all', 'submitted', 'accepted', 'rejected'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize ${
              filter === st
                ? 'bg-[#001237] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-[#001237]'
            }`}
          >
            {st} ({st === 'all' ? myQuotes.length : myQuotes.filter((r) => r.quote.status === st).length})
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Receipt className="w-6 h-6" />}
          title="No quotations found"
          description="Acknowledge an incoming RFQ and submit a quotation to see it tracked here."
          primaryAction={
            <Link href="/vendor/rfqs" className="px-4 py-2.5 rounded-xl bg-[#001237] text-white text-xs font-bold">
              Go to Incoming RFQs
            </Link>
          }
        />
      ) : (
        <div className="space-y-3.5">
          {visible.map(({ rfq, quote, requestedQty, unit }) => (
            <div
              key={quote.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#001237]">{rfq.reference}</span>
                  <span className="text-[11px] text-slate-400">v{quote.rfqVersion}</span>
                  <StatusBadge
                    label={quote.status}
                    tone={
                      quote.status === 'accepted'
                        ? 'success'
                        : quote.status === 'rejected'
                          ? 'danger'
                          : 'info'
                    }
                  />
                  {quote.isPartialOffer && (
                    <StatusBadge
                      label={`Partial: ${quote.offeredQty}/${requestedQty} ${unit}`}
                      tone="warning"
                    />
                  )}
                </div>
                <p className="text-sm font-bold text-[#001237]">{rfq.title}</p>
                <p className="text-xs text-slate-600">
                  Offered: <strong>{quote.offeredQty} {unit}</strong> at{' '}
                  <strong>{formatNgn(quote.unitPriceNgn)}</strong> + Shipping{' '}
                  <strong>{formatNgn(quote.shippingNgn)}</strong> ({quote.shippingType.replace('_', ' ')})
                </p>
                <p className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Valid until {formatWatDate(quote.validUntil)}
                </p>
              </div>
              <div className="text-left md:text-right shrink-0 space-y-2">
                <div>
                  <p className="text-[11px] text-slate-400 uppercase font-bold">Landed Total</p>
                  <p className="text-lg font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]">
                    {formatNgn(quote.landedTotalNgn)}
                  </p>
                </div>
                <Link
                  href="/vendor/rfqs"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#001237] hover:text-[#4FAAA7]"
                >
                  <span>View RFQ</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
