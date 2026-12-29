'use client';

import React, { useState } from 'react';
import { FileText, Truck, Star, CheckCircle2, XCircle } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  SectionCard,
  ConfirmActionModal,
  formatNgn,
  formatWatDate,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge, rfqStatusMeta, orderStageMeta } from '@/components/ui/StatusBadge';
import { ModerationItem } from '@/types';

export default function AdminOperationsPage() {
  const { rfqs, orders, reviews, moderationQueue, decideModerationItem } = useMarketplace();
  const [tab, setTab] = useState<'rfqs' | 'orders' | 'reviews'>('rfqs');
  const [pendingDecision, setPendingDecision] = useState<{
    item: ModerationItem;
    status: 'approved' | 'rejected';
  } | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const reviewDisputes = moderationQueue.filter((m) => m.type === 'review_dispute');

  const handleConfirm = (reason: string) => {
    if (!pendingDecision) return;
    decideModerationItem(pendingDecision.item.id, pendingDecision.status, reason);
    setBanner(`Dispute "${pendingDecision.item.title}" marked ${pendingDecision.status} (audit logged).`);
    setPendingDecision(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Operations', href: '/admin' }, { label: 'RFQs, Orders & Reviews' }]}
        title="RFQs, orders & review oversight"
        subtitle="Monitor marketplace procurement stages, delivery exceptions, and review disputes without unauthorized impersonation or silent state overrides."
      />

      {banner && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold">
          {banner}
        </div>
      )}

      <div className="flex flex-wrap gap-2" role="tablist">
        {(
          [
            { id: 'rfqs', label: `RFQs & Quotes (${rfqs.length})`, icon: FileText },
            { id: 'orders', label: `Orders & Tracking (${orders.length})`, icon: Truck },
            { id: 'reviews', label: `Reviews & Disputes (${reviews.length})`, icon: Star },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold ${
                tab === t.id
                  ? 'bg-[#001237] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:text-[#001237]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'rfqs' && (
        <SectionCard title="RFQ & quotation monitor" subtitle="Read-only operational visibility across RFQ versions and quote counts.">
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-left border-collapse min-w-[620px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pr-3">Reference</th>
                  <th className="py-2.5 pr-3">Title</th>
                  <th className="py-2.5 pr-3">Locality</th>
                  <th className="py-2.5 pr-3">Quotes</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5">Updated</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {rfqs.map((r) => {
                  const meta = rfqStatusMeta(r.status);
                  return (
                    <tr key={r.id}>
                      <td className="py-3 pr-3 font-mono font-bold text-[#001237]">
                        {r.reference} <span className="text-slate-400">v{r.version}</span>
                      </td>
                      <td className="py-3 pr-3 font-semibold text-slate-800">{r.title}</td>
                      <td className="py-3 pr-3 text-slate-600">{r.deliveryAddressSnapshot.locality}</td>
                      <td className="py-3 pr-3 font-bold text-[#001237]">{r.quotes.length}</td>
                      <td className="py-3 pr-3">
                        <StatusBadge label={meta.label} tone={meta.tone} icon={meta.icon} />
                      </td>
                      <td className="py-3 text-slate-500">{formatWatDate(r.updatedAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {tab === 'orders' && (
        <SectionCard title="Orders & fulfilment monitor" subtitle="Track partial deliveries, deadlines, and reported exceptions.">
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pr-3">Order</th>
                  <th className="py-2.5 pr-3">Supplier</th>
                  <th className="py-2.5 pr-3">Fulfilment</th>
                  <th className="py-2.5 pr-3">Total (NGN)</th>
                  <th className="py-2.5 pr-3">Stage</th>
                  <th className="py-2.5">ETA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {orders.map((o) => {
                  const meta = orderStageMeta(o.currentStage);
                  return (
                    <tr key={o.id}>
                      <td className="py-3 pr-3 font-mono font-bold text-[#001237]">{o.orderNumber}</td>
                      <td className="py-3 pr-3 text-slate-700">{o.vendorName}</td>
                      <td className="py-3 pr-3 font-semibold text-[#001237]">
                        {o.deliveredQty}/{o.orderedQty} {o.unitOfMeasure}
                      </td>
                      <td className="py-3 pr-3 font-bold text-[#001237]">
                        {formatNgn(o.confirmedTotalNgn)}
                      </td>
                      <td className="py-3 pr-3">
                        <StatusBadge label={meta.label} tone={meta.tone} />
                      </td>
                      <td className="py-3 text-slate-500">{o.expectedDeliveryDate}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      {tab === 'reviews' && (
        <div className="space-y-6">
          <SectionCard
            title="Flagged reviews & disputes"
            subtitle="Adjudicate with mandatory audit reason; never directly rewrite buyer feedback."
          >
            <div className="space-y-3">
              {reviewDisputes.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-[#F6F8FB] border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#001237]">{item.title}</span>
                      <StatusBadge
                        label={item.status}
                        tone={
                          item.status === 'approved'
                            ? 'success'
                            : item.status === 'rejected'
                              ? 'danger'
                              : 'warning'
                        }
                      />
                    </div>
                    <p className="text-xs text-slate-600">{item.details}</p>
                    <p className="text-[11px] text-slate-400">
                      Reported by {item.submittedBy} • {formatWatDate(item.submittedAt)}
                    </p>
                  </div>
                  {item.status === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPendingDecision({ item, status: 'rejected' })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 bg-white text-xs font-bold text-rose-700 hover:bg-rose-50"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Dismiss
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDecision({ item, status: 'approved' })}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#4FAAA7]" /> Uphold
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Verified buyer reviews">
            <div className="divide-y divide-slate-100 text-xs">
              {reviews.map((rev) => (
                <div key={rev.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#001237]">
                      {rev.buyerName} • <span className="font-mono text-slate-500">{rev.orderNumber}</span>
                    </span>
                    <StatusBadge
                      label={rev.moderationStatus.replace('_', ' ')}
                      tone={rev.moderationStatus === 'published' ? 'success' : 'warning'}
                    />
                  </div>
                  <p className="text-slate-600">
                    Quality {rev.qualityScore}/5 • Speed {rev.speedScore}/5 • Comm {rev.communicationScore}/5
                  </p>
                  <p className="text-slate-700">{rev.comment}</p>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      )}

      <ConfirmActionModal
        open={Boolean(pendingDecision)}
        title="Record Audited Dispute Decision"
        description={
          pendingDecision ? `Provide a written audit reason for "${pendingDecision.item.title}".` : ''
        }
        confirmLabel="Confirm Decision"
        tone={pendingDecision?.status === 'rejected' ? 'danger' : 'primary'}
        requireReason
        onConfirm={handleConfirm}
        onClose={() => setPendingDecision(null)}
      />
    </div>
  );
}
