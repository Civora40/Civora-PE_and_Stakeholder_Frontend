'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FileText, Plus, ArrowRight, Trash2, Lock, Edit3, XCircle } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { StatusBadge, rfqStatusMeta } from '@/components/ui/StatusBadge';
import { RFQStatus } from '@/types';

const FILTERS: Array<'all' | RFQStatus> = [
  'all',
  'draft',
  'submitted',
  'acknowledged',
  'quoted',
  'accepted',
  'cancelled',
];

export default function BuyerRFQsPage() {
  const { rfqs, deleteDraftRFQ, cancelSubmittedRFQ } = useMarketplace();
  const [filter, setFilter] = useState<'all' | RFQStatus>('all');
  const [feedback, setFeedback] = useState<string | null>(null);

  const visibleRfqs = rfqs.filter((r) => filter === 'all' || r.status === filter);

  const handleDeleteDraft = (id: string, ref: string) => {
    const res = deleteDraftRFQ(id);
    if (res.ok) setFeedback(`Draft ${ref} permanently deleted.`);
    else setFeedback(res.error || 'Unable to delete.');
  };

  const handleQuickCancel = (id: string, ref: string) => {
    const res = cancelSubmittedRFQ(id, 'Scope revised by site engineer (preview cancellation).');
    if (res.ok) setFeedback(`Submitted ${ref} cancelled with audit reason.`);
    else setFeedback(res.error || 'Unable to cancel.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]">
            My RFQs &amp; Drafts
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Drafts are editable &amp; deletable. Submitted RFQs remain editable only within the server-permitted window before vendor acknowledgement (R10).
          </p>
        </div>
        <Link
          href="/buyer/rfqs/new"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#001237] text-white hover:bg-[#18243D] shrink-0"
        >
          <Plus className="w-4 h-4" /> New RFQ
        </Link>
      </div>

      {feedback && (
        <div role="status" className="bg-blue-50 border border-blue-200 text-blue-900 rounded-xl px-4 py-2.5 text-xs font-semibold">
          {feedback}
        </div>
      )}

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter RFQs by status">
        {FILTERS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setFilter(st)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize ${
              filter === st ? 'bg-[#001237] text-white' : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {st} ({st === 'all' ? rfqs.length : rfqs.filter((r) => r.status === st).length})
          </button>
        ))}
      </div>

      {/* RFQ Cards */}
      {visibleRfqs.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center space-y-2">
          <FileText className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-[#001237]">No RFQs match this filter</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {visibleRfqs.map((rfq) => {
            const meta = rfqStatusMeta(rfq.status);
            return (
              <div
                key={rfq.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-600">{rfq.reference}</span>
                    <span className="text-[11px] text-slate-400">v{rfq.version}</span>
                    <StatusBadge label={meta.label} tone={meta.tone} icon={meta.icon} />
                    {rfq.splitSourcingApproved && (
                      <StatusBadge label="Opt-In Split Sourcing" tone="info" />
                    )}
                    {rfq.quotes.length > 0 && (
                      <StatusBadge label={`${rfq.quotes.length} Quote(s)`} tone="warning" />
                    )}
                  </div>
                  <h2 className="text-base font-bold text-[#001237]">
                    <Link href={`/buyer/rfqs/${rfq.id}`} className="hover:text-[#3B68DE]">
                      {rfq.title}
                    </Link>
                  </h2>
                  <p className="text-xs text-slate-600">
                    {rfq.items.map((i) => `${i.quantity} ${i.unitOfMeasure}s ${i.productName} (${i.variantLabel})`).join(' • ')}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Delivery snapshot: <strong>{rfq.deliveryAddressSnapshot.label}</strong> ({rfq.deliveryAddressSnapshot.locality}, {rfq.deliveryAddressSnapshot.state})
                  </p>
                  {rfq.permissions.lockReason && (
                    <p className="text-[11px] text-indigo-800 inline-flex items-center gap-1 font-medium">
                      <Lock className="w-3 h-3" /> {rfq.permissions.lockReason}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {rfq.permissions.canDelete && (
                    <button
                      type="button"
                      onClick={() => handleDeleteDraft(rfq.id, rfq.reference)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-rose-700 border border-rose-200 hover:bg-rose-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete Draft
                    </button>
                  )}
                  {rfq.permissions.canCancel && rfq.status !== 'draft' && (
                    <button
                      type="button"
                      onClick={() => handleQuickCancel(rfq.id, rfq.reference)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg text-xs font-semibold text-amber-800 border border-amber-200 hover:bg-amber-50"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Cancel RFQ
                    </button>
                  )}
                  <Link
                    href={`/buyer/rfqs/${rfq.id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-[#001237] text-white hover:bg-[#18243D]"
                  >
                    {rfq.permissions.canEdit ? (
                      <>
                        <Edit3 className="w-3.5 h-3.5" /> Manage / Edit
                      </>
                    ) : (
                      <>
                        View &amp; Compare <ArrowRight className="w-3.5 h-3.5" />
                      </>
                    )}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
