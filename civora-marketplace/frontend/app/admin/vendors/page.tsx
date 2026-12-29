'use client';

import React, { useState } from 'react';
import { CheckCircle2, XCircle, FileCheck, Store } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  SectionCard,
  ConfirmActionModal,
  formatWatDate,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { KYCSubmission } from '@/types';

export default function AdminVendorsPage() {
  const { vendors, kycApplications, reviewKycApplication } = useMarketplace();
  const vendorApps = kycApplications.filter((a) => a.role === 'mkt_vendor');

  const [pendingAction, setPendingAction] = useState<{
    app: KYCSubmission;
    decision: 'verified' | 'rejected';
  } | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const handleConfirm = (reason: string) => {
    if (!pendingAction) return;
    const finalReason =
      reason || 'Vendor CAC, director ID, and yard credentials verified by Marketplace Admin.';
    reviewKycApplication(pendingAction.app.id, pendingAction.decision, finalReason);
    setBanner(
      `${pendingAction.decision === 'verified' ? 'Approved' : 'Rejected'} Vendor KYC for ${pendingAction.app.organizationName || pendingAction.app.fullName} (audit logged).`
    );
    setPendingAction(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Operations', href: '/admin' }, { label: 'Vendors' }]}
        title="Vendors & supplier onboarding"
        subtitle="Verify supplier KYC documents and oversee registered storefronts. Vendors cannot self-verify."
      />

      {banner && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold">
          {banner}
        </div>
      )}

      <SectionCard
        title="Vendor KYC onboarding queue"
        subtitle="Review CAC, TIN, director ID, and depot address evidence before granting verified vendor status."
      >
        <div className="space-y-4">
          {vendorApps.map((app) => (
            <div
              key={app.id}
              className="p-4 rounded-2xl bg-[#F6F8FB] border border-slate-200/80 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#001237]">{app.reference}</span>
                  <StatusBadge
                    label={
                      app.status === 'verified'
                        ? 'Approved'
                        : app.status === 'rejected'
                          ? 'Rejected'
                          : 'Pending Review'
                    }
                    tone={
                      app.status === 'verified'
                        ? 'success'
                        : app.status === 'rejected'
                          ? 'danger'
                          : 'warning'
                    }
                  />
                </div>
                <p className="text-sm font-bold text-[#001237]">
                  {app.organizationName || 'Supplier Business'} ({app.fullName})
                </p>
                <p className="text-xs text-slate-600">
                  {app.locality}, {app.state} • {app.idType}
                  {app.cacNumber ? ` • CAC: ${app.cacNumber}` : ''}
                  {app.tinNumber ? ` • TIN: ${app.tinNumber}` : ''}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {app.uploadedDocs.map((doc) => (
                    <span
                      key={doc}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[11px] text-emerald-800"
                    >
                      <FileCheck className="w-3 h-3" /> {doc}
                    </span>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400">Submitted: {formatWatDate(app.submittedAt)}</p>
              </div>

              {app.status === 'submitted_pending_review' && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setPendingAction({ app, decision: 'rejected' })}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-white text-xs font-bold text-rose-700 hover:bg-rose-50"
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingAction({ app, decision: 'verified' })}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#4FAAA7]" /> Approve Vendor
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Registered marketplace vendors" subtitle="Stable vendor codes, verification status, and verified performance counts.">
        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-left border-collapse min-w-[640px]">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-3">Code</th>
                <th className="py-2.5 pr-3">Business Name</th>
                <th className="py-2.5 pr-3">Location</th>
                <th className="py-2.5 pr-3">Verification</th>
                <th className="py-2.5 pr-3">Reviews</th>
                <th className="py-2.5">On-Time Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {vendors.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50/70">
                  <td className="py-3 pr-3 font-mono font-bold text-[#001237]">{v.code}</td>
                  <td className="py-3 pr-3 font-bold text-[#001237] inline-flex items-center gap-1.5">
                    <Store className="w-3.5 h-3.5 text-[#4FAAA7]" /> {v.name}
                  </td>
                  <td className="py-3 pr-3 text-slate-600">{v.locality}, {v.state}</td>
                  <td className="py-3 pr-3">
                    <StatusBadge
                      label={v.verified ? 'Verified' : 'Pending Review'}
                      tone={v.verified ? 'success' : 'warning'}
                    />
                  </td>
                  <td className="py-3 pr-3 text-slate-600">
                    {v.metrics.verifiedReviewsCount > 0
                      ? `${v.metrics.verifiedReviewsCount} verified`
                      : 'New (0)'}
                  </td>
                  <td className="py-3 font-semibold text-[#001237]">
                    {v.metrics.onTimeDeliveryRate !== null ? `${v.metrics.onTimeDeliveryRate}%` : 'N/A'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <ConfirmActionModal
        open={Boolean(pendingAction)}
        title={
          pendingAction?.decision === 'verified'
            ? 'Approve Vendor Onboarding KYC'
            : 'Reject Vendor Onboarding KYC'
        }
        description={
          pendingAction
            ? `${pendingAction.decision === 'verified' ? 'Approve' : 'Reject'} ${pendingAction.app.organizationName} (${pendingAction.app.reference})? Decision will be logged with your admin identity.`
            : ''
        }
        confirmLabel={
          pendingAction?.decision === 'verified' ? 'Confirm Approval' : 'Confirm Rejection'
        }
        tone={pendingAction?.decision === 'rejected' ? 'danger' : 'primary'}
        requireReason={pendingAction?.decision === 'rejected'}
        reasonLabel="Audit reason"
        onConfirm={handleConfirm}
        onClose={() => setPendingAction(null)}
      />
    </div>
  );
}
