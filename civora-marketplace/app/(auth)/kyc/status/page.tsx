'use client';

import React from 'react';
import Link from 'next/link';
import { CheckCircle2, Clock, ShieldCheck, ArrowRight, FileCheck } from 'lucide-react';
import { AuthJourneyShell } from '@/components/auth/AuthJourneyShell';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function KycStatusPage() {
  const { kycDraft, simulateApproveKyc, switchRole } = useMarketplace();
  const isVendor = kycDraft.role === 'mkt_vendor';
  const isVerified = kycDraft.status === 'verified';

  return (
    <AuthJourneyShell
      currentStep={4}
      role={kycDraft.role}
      pillText={isVerified ? 'KYC Verification Approved' : 'KYC Application Submitted'}
      headline={isVerified ? 'Account Verified' : 'Under KYC Review'}
      subtitle={
        isVerified
          ? 'Your identity and business credentials are verified. You can now access your marketplace workspace.'
          : 'Our moderation desk reviews submitted identity and business documents before activating live verification badges.'
      }
    >
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="text-center space-y-3">
          <div
            className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center ${
              isVerified ? 'bg-emerald-50 text-emerald-700' : 'bg-[#D8F2F0] text-[#001237]'
            }`}
          >
            {isVerified ? (
              <ShieldCheck className="w-7 h-7" aria-hidden="true" />
            ) : (
              <Clock className="w-7 h-7" aria-hidden="true" />
            )}
          </div>
          <div className="space-y-1">
            <div className="flex justify-center">
              <StatusBadge
                label={isVerified ? 'KYC Verified' : 'Pending Moderation Review'}
                tone={isVerified ? 'success' : 'warning'}
                icon={isVerified ? 'verified' : 'clock'}
              />
            </div>
            <h2 className="text-2xl font-bold text-[#001237] pt-1">
              {isVerified ? 'Ready to Proceed' : 'KYC Application Received'}
            </h2>
            <p className="text-xs text-slate-500">
              Reference: <strong className="font-mono text-[#001237]">{kycDraft.reference}</strong> • Role:{' '}
              <strong>{isVendor ? 'Vendor / Supplier' : 'Buyer / Engineer'}</strong>
            </p>
          </div>
        </div>

        {/* Submitted Summary Card */}
        <div className="bg-[#F6F8FB] border border-slate-200 rounded-2xl p-4 space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-500">Applicant</span>
            <span className="font-bold text-[#001237]">{kycDraft.fullName || 'Preview Applicant'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Organization</span>
            <span className="font-bold text-[#001237]">{kycDraft.organizationName || 'SK Projects / Depot'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Location</span>
            <span className="font-bold text-[#001237]">
              {kycDraft.locality}, {kycDraft.state}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">ID Type</span>
            <span className="font-bold text-[#001237]">{kycDraft.idType}</span>
          </div>
          {kycDraft.cacNumber && (
            <div className="flex justify-between">
              <span className="text-slate-500">CAC Number</span>
              <span className="font-mono font-bold text-[#001237]">{kycDraft.cacNumber}</span>
            </div>
          )}
          <div className="pt-2 border-t border-slate-200 space-y-1">
            <span className="text-slate-500 block font-semibold">Attached Documents:</span>
            {kycDraft.uploadedDocs.length > 0 ? (
              kycDraft.uploadedDocs.map((d) => (
                <p key={d} className="inline-flex items-center gap-1.5 text-emerald-800 font-medium mr-3">
                  <FileCheck className="w-3.5 h-3.5" /> {d}
                </p>
              ))
            ) : (
              <p className="text-slate-500">Preview documents recorded</p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2.5">
          {!isVerified && (
            <button
              type="button"
              onClick={simulateApproveKyc}
              className="w-full py-3 rounded-xl bg-[#D8F2F0] hover:bg-[#4FAAA7] text-[#001237] text-xs font-bold transition-colors inline-flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simulate Admin KYC Approval (Preview Walkthrough)</span>
            </button>
          )}

          <Link
            href={isVendor ? '/vendor' : '/buyer/rfqs'}
            onClick={() => switchRole(kycDraft.role)}
            className="w-full py-3.5 rounded-xl bg-[#001237] hover:bg-[#18243D] text-white text-sm font-bold transition-colors inline-flex items-center justify-center gap-2"
          >
            <span>Continue to {isVendor ? 'Vendor Workbench' : 'Buyer Workspace'}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>

          <Link
            href="/admin"
            onClick={() => switchRole('mkt_admin')}
            className="block text-center text-xs font-semibold text-slate-500 hover:text-[#001237] pt-1"
          >
            Inspect this KYC application in Admin Moderation Queue →
          </Link>
        </div>
      </div>
    </AuthJourneyShell>
  );
}
