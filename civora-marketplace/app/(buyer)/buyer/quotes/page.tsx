'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Receipt,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ArrowRight,
  Clock,
  Store,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  EmptyState,
  ConfirmActionModal,
  formatNgn,
  formatWatDate,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { RFQ, VendorQuote } from '@/types';

export default function BuyerQuotationsPage() {
  const router = useRouter();
  const { rfqs, acceptQuote, rejectQuote } = useMarketplace();
  const [tab, setTab] = useState<'all' | 'submitted' | 'accepted' | 'rejected'>('all');
  const [confirmAccept, setConfirmAccept] = useState<{ rfq: RFQ; quote: VendorQuote } | null>(null);
  const [confirmReject, setConfirmReject] = useState<{ rfq: RFQ; quote: VendorQuote } | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const allQuotes = rfqs.flatMap((rfq) =>
    rfq.quotes.map((quote) => ({
      rfq,
      quote,
      requestedQty: rfq.items.reduce((sum, item) => sum + item.quantity, 0),
      unit: rfq.items[0]?.unitOfMeasure || 'units',
    }))
  );

  const visible = allQuotes.filter((row) => tab === 'all' || row.quote.status === tab);

  const handleConfirmAccept = () => {
    if (!confirmAccept) return;
    const order = acceptQuote(confirmAccept.rfq.id, confirmAccept.quote.id);
    setConfirmAccept(null);
    if (order) {
      setBanner(
        `Quote accepted. Order ${order.orderNumber} created with immutable agreed terms.`
      );
      router.push(`/buyer/orders/${order.id}`);
    }
  };

  const handleConfirmReject = (reason: string) => {
    if (!confirmReject) return;
    rejectQuote(confirmReject.rfq.id, confirmReject.quote.id, reason);
    setBanner(`Declined quotation from ${confirmReject.quote.vendorName}.`);
    setConfirmReject(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Overview', href: '/buyer' }, { label: 'Quotations' }]}
        title="Quotations"
        subtitle="Compare compatible supplier offers, verify shipping basis and stock coverage, and accept or decline before validity expires."
        primaryAction={
          <Link
            href="/buyer/rfqs/new"
            className="px-4 py-2.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
          >
            Create RFQ
          </Link>
        }
      />

      {banner && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold">
          {banner}
        </div>
      )}

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter quotations">
        {(
          [
            { id: 'all', label: 'All' },
            { id: 'submitted', label: 'Awaiting decision' },
            { id: 'accepted', label: 'Accepted' },
            { id: 'rejected', label: 'Rejected' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              tab === t.id
                ? 'bg-[#001237] text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:text-[#001237]'
            }`}
          >
            {t.label} (
            {t.id === 'all'
              ? allQuotes.length
              : allQuotes.filter((r) => r.quote.status === t.id).length}
            )
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<Receipt className="w-6 h-6" />}
          title="No quotations in this view"
          description="Supplier quotations will appear here as vendors respond to your submitted RFQs."
          primaryAction={
            <Link
              href="/buyer/rfqs"
              className="px-4 py-2.5 rounded-xl bg-[#001237] text-white text-xs font-bold"
            >
              View My RFQs
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {visible.map(({ rfq, quote, requestedQty, unit }) => {
            const hasShortage = quote.isPartialOffer || quote.offeredQty < requestedQty;
            return (
              <div
                key={quote.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#001237]">
                        <Store className="w-4 h-4 text-[#4FAAA7]" /> {quote.vendorName}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500">
                        {quote.vendorCode}
                      </span>
                      <StatusBadge
                        label={quote.status === 'submitted' ? 'Awaiting Decision' : quote.status}
                        tone={
                          quote.status === 'accepted'
                            ? 'success'
                            : quote.status === 'rejected'
                              ? 'danger'
                              : 'info'
                        }
                      />
                      {hasShortage && (
                        <StatusBadge
                          label={`Shortage: ${quote.offeredQty} of ${requestedQty} ${unit}`}
                          tone="warning"
                          icon="warn"
                        />
                      )}
                    </div>
                    <p className="text-xs text-slate-600">
                      For <strong className="font-mono text-[#001237]">{rfq.reference}</strong> (v
                      {quote.rfqVersion}) • {rfq.title}
                    </p>
                  </div>

                  <div className="text-left md:text-right">
                    <p className="text-[11px] uppercase tracking-wider text-slate-400 font-bold">
                      Landed Total (NGN)
                    </p>
                    <p className="text-xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]">
                      {formatNgn(quote.landedTotalNgn)}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {formatNgn(quote.unitPriceNgn)} / {unit} • Shipping:{' '}
                      {formatNgn(quote.shippingNgn)} (
                      {quote.shippingType === 'confirmed_quote'
                        ? 'Confirmed quote'
                        : 'Illustrative estimate'}
                      )
                    </p>
                  </div>
                </div>

                {hasShortage && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                      <span>
                        <strong>Partial stock coverage:</strong> Supplier can fulfil{' '}
                        <strong>{quote.offeredQty}</strong> of your requested{' '}
                        <strong>{requestedQty} {unit}</strong>. Civora never auto-splits orders —
                        accept for {quote.offeredQty} {unit} or source the remaining{' '}
                        {requestedQty - quote.offeredQty} {unit} from an alternative supplier.
                      </span>
                    </div>
                    <Link
                      href="/buyer/vendors"
                      className="shrink-0 font-bold text-amber-950 underline"
                    >
                      Find alternative supplier
                    </Link>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-xs">
                  <div className="flex flex-wrap items-center gap-4 text-slate-500">
                    <span>Lead time: <strong className="text-[#001237]">{quote.leadTimeDays} day(s)</strong></span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Valid until {formatWatDate(quote.validUntil)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/buyer/rfqs/${rfq.id}`}
                      className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#001237] hover:bg-slate-50 inline-flex items-center gap-1"
                    >
                      <span>View RFQ</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    {quote.status === 'submitted' && (
                      <>
                        <button
                          type="button"
                          onClick={() => setConfirmReject({ rfq, quote })}
                          className="px-3 py-2 rounded-xl border border-rose-200 text-xs font-bold text-rose-700 hover:bg-rose-50 inline-flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmAccept({ rfq, quote })}
                          className="px-4 py-2 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D] inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#4FAAA7]" /> Accept Quote
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmActionModal
        open={Boolean(confirmAccept)}
        title="Confirm Quotation Acceptance"
        description={
          confirmAccept
            ? `Accept ${confirmAccept.quote.vendorName}'s quote for ${confirmAccept.quote.offeredQty} units at ${formatNgn(confirmAccept.quote.landedTotalNgn)} (NGN)? Terms, quantities, and delivery address snapshot will lock into a confirmed order. Live payment is separate and not collected in Phase 01C.`
            : ''
        }
        confirmLabel="Confirm & Create Order"
        onConfirm={handleConfirmAccept}
        onClose={() => setConfirmAccept(null)}
      />

      <ConfirmActionModal
        open={Boolean(confirmReject)}
        title="Decline Quotation"
        description={
          confirmReject
            ? `Decline quotation from ${confirmReject.quote.vendorName} for ${confirmReject.rfq.reference}?`
            : ''
        }
        confirmLabel="Decline Quotation"
        tone="danger"
        requireReason
        reasonLabel="Reason for declining (optional/audit)"
        reasonPlaceholder="e.g., Price above budget or insufficient stock coverage..."
        onConfirm={handleConfirmReject}
        onClose={() => setConfirmReject(null)}
      />
    </div>
  );
}
