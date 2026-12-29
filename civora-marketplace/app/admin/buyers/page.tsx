'use client';

import React, { useState } from 'react';
import { CheckCircle2, XCircle, FileCheck, Users } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  SectionCard,
  EmptyState,
  ConfirmActionModal,
  formatWatDate,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { KYCSubmission } from '@/types';

export default function AdminBuyersPage() {
  const { kycApplications, reviewKycApplication } = useMarketplace();
  const buyerApps = kycApplications.filter((a) => a.role === 'mkt_buyer');

  const [pendingAction, setPendingAction] = useState<{
    app: KYCSubmission;
    decision: 'verified' | 'rejected';
  } | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const handleConfirm = (reason: string) => {
    if (!pendingAction) return;
    const finalReason =
      reason || 'Buyer identity & corporate credentials verified by Marketplace Admin.';
    reviewKycApplication(pendingAction.app.id, pendingAction.decision, finalReason);
    setBanner(
      `${pendingAction.decision === 'verified' ? 'Approved' : 'Rejected'} Buyer KYC for ${pendingAction.app.organizationName || pendingAction.app.fullName} (audit logged).`
    );
    setPendingAction(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Operations', href: '/admin' }, { label: 'Buyers' }]}
        title="Buyers management"
        subtitle="Review Buyer KYC onboarding applications and scoped buyer status. Passwords and unlogged impersonation are never permitted."
      />

      {banner && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold">
          {banner}
        </div>
      )}

      <SectionCard
        title="Buyer KYC & onboarding queue"
        subtitle="Approving unlocks the buyer's procurement workspace and RFQ submission."
      >
        {buyerApps.length === 0 ? (
          <EmptyState
            icon={<Users className="w-6 h-6" />}
            title="No buyer KYC applications"
            description="New buyer registrations requiring verification will appear here."
          />
        ) : (
          <div className="space-y-4">
            {buyerApps.map((app) => (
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
                    {app.fullName || 'Buyer Applicant'} — {app.organizationName || 'Organization'}
                  </p>
                  <p className="text-xs text-slate-600">
                    {app.email} • {app.locality}, {app.state} • {app.idType}
                    {app.professionalId ? ` • ${app.professionalId}` : ''}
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
                  <p className="text-[11px] text-slate-400">
                    Submitted: {formatWatDate(app.submittedAt)}
                  </p>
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
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#4FAAA7]" /> Approve Buyer
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      <ConfirmActionModal
        open={Boolean(pendingAction)}
        title={
          pendingAction?.decision === 'verified'
            ? 'Approve Buyer KYC Application'
            : 'Reject Buyer KYC Application'
        }
        description={
          pendingAction
            ? `${pendingAction.decision === 'verified' ? 'Approve' : 'Reject'} ${pendingAction.app.fullName} (${pendingAction.app.reference})? This action is recorded in the immutable admin audit log.`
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
