'use client';

import React, { useState } from 'react';
import { CheckCircle2, XCircle, Layers, Tag, Award } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  SectionCard,
  ConfirmActionModal,
  formatWatDate,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ModerationItem } from '@/types';

export default function AdminCataloguePage() {
  const { products, brands, moderationQueue, decideModerationItem } = useMarketplace();
  const [tab, setTab] = useState<'registry' | 'categories' | 'brands'>('registry');
  const [pendingDecision, setPendingDecision] = useState<{
    item: ModerationItem;
    status: 'approved' | 'rejected';
  } | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const registryModItems = moderationQueue.filter((m) => m.type === 'custom_product');

  const categoryMap = products.reduce<Record<string, number>>((acc, p) => {
    acc[p.category] = (acc[p.category] || 0) + 1;
    return acc;
  }, {});

  const handleConfirm = (reason: string) => {
    if (!pendingDecision) return;
    decideModerationItem(pendingDecision.item.id, pendingDecision.status, reason);
    setBanner(`Registry item "${pendingDecision.item.title}" ${pendingDecision.status} (audit logged).`);
    setPendingDecision(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Operations', href: '/admin' }, { label: 'Registry & Brands' }]}
        title="Product registry, categories & brands"
        subtitle="Approve custom product suggestions into the central registry, oversee taxonomy categories, and verify brand assets."
      />

      {banner && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold">
          {banner}
        </div>
      )}

      <div className="flex flex-wrap gap-2" role="tablist">
        {(
          [
            { id: 'registry', label: 'Product Registry', icon: Layers },
            { id: 'categories', label: 'Categories', icon: Tag },
            { id: 'brands', label: 'Brands', icon: Award },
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

      {tab === 'registry' && (
        <div className="space-y-6">
          <SectionCard
            title="Pending unlisted product suggestions"
            subtitle="All approvals and rejections require an audited reason."
          >
            <div className="space-y-3">
              {registryModItems.map((item) => (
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
                      Submitted by {item.submittedBy} • {formatWatDate(item.submittedAt)}
                    </p>
                  </div>
                  {item.status === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPendingDecision({ item, status: 'rejected' })}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-200 bg-white text-xs font-bold text-rose-700 hover:bg-rose-50"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDecision({ item, status: 'approved' })}
                        className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#4FAAA7]" /> Approve
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="Central product registry" subtitle="Canonical product definitions and variants.">
            <div className="overflow-x-auto -mx-5 px-5">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-2.5 pr-3">Product</th>
                    <th className="py-2.5 pr-3">Category</th>
                    <th className="py-2.5 pr-3">Variants</th>
                    <th className="py-2.5 pr-3">Standard</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td className="py-3 pr-3 font-bold text-[#001237]">{p.name}</td>
                      <td className="py-3 pr-3 text-slate-600">{p.category}</td>
                      <td className="py-3 pr-3 text-slate-600">
                        {p.variants.map((v) => v.label).join(', ')}
                      </td>
                      <td className="py-3 pr-3 font-mono text-[11px] text-slate-500">{p.standardRef}</td>
                      <td className="py-3">
                        <StatusBadge
                          label={p.registryStatus === 'verified' ? 'Verified' : 'Pending'}
                          tone={p.registryStatus === 'verified' ? 'success' : 'warning'}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </SectionCard>
        </div>
      )}

      {tab === 'categories' && (
        <SectionCard
          title="Marketplace categories"
          subtitle="Referenced categories are archived rather than deleted to preserve historical order snapshots."
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(categoryMap).map(([cat, count]) => (
              <div
                key={cat}
                className="p-4 rounded-xl bg-[#F6F8FB] border border-slate-200/80 flex items-center justify-between"
              >
                <div>
                  <p className="text-sm font-bold text-[#001237]">{cat}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{count} registered item(s)</p>
                </div>
                <StatusBadge label="Active" tone="success" />
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {tab === 'brands' && (
        <SectionCard
          title="Manufacturer brands"
          subtitle="Verified brand records with asset rights validation."
        >
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  <th className="py-2.5 pr-3">Code</th>
                  <th className="py-2.5 pr-3">Brand</th>
                  <th className="py-2.5 pr-3">Country</th>
                  <th className="py-2.5 pr-3">Categories</th>
                  <th className="py-2.5">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {brands.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-3 font-mono font-bold text-[#001237]">{b.code}</td>
                    <td className="py-3 pr-3 font-bold text-[#001237]">{b.name}</td>
                    <td className="py-3 pr-3 text-slate-600">{b.country}</td>
                    <td className="py-3 pr-3 text-slate-600">{b.categories.join(', ')}</td>
                    <td className="py-3">
                      <StatusBadge
                        label={b.assetApproved ? 'Asset Approved' : 'Pending Review'}
                        tone={b.assetApproved ? 'success' : 'warning'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </SectionCard>
      )}

      <ConfirmActionModal
        open={Boolean(pendingDecision)}
        title={`${pendingDecision?.status === 'approved' ? 'Approve' : 'Reject'} Registry Suggestion`}
        description={
          pendingDecision
            ? `Record an audited decision for "${pendingDecision.item.title}".`
            : ''
        }
        confirmLabel={pendingDecision?.status === 'approved' ? 'Confirm Approval' : 'Confirm Rejection'}
        tone={pendingDecision?.status === 'rejected' ? 'danger' : 'primary'}
        requireReason
        onConfirm={handleConfirm}
        onClose={() => setPendingDecision(null)}
      />
    </div>
  );
}
