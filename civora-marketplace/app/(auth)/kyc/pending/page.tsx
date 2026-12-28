'use client';

import React from 'react';
import Link from 'next/link';
import {
  Clock,
  ShieldCheck,
  XCircle,
  ArrowRight,
  FileCheck,
  Building2,
  Store,
  RefreshCw,
} from 'lucide-react';
import { AuthJourneyShell } from '@/components/auth/AuthJourneyShell';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function KycPendingPage() {
  const { kycDraft, signIn } = useMarketplace();
  const isVendor = kycDraft.role === 'mkt_vendor';
  const isVerified = kycDraft.status === 'verified';
  const isRejected = kycDraft.status === 'rejected';

  const handleActivateSession = () => {
    signIn(kycDraft.role, {
      name: kycDraft.fullName,
      email: kycDraft.email,
      organizationName: kycDraft.organizationName,
    });
  };

  return (
    <AuthJourneyShell
      currentStep={4}
      role={kycDraft.role}
      pillText={
        isVerified
          ? 'KYC Verification Approved'
          : isRejected
            ? 'KYC Revision Required'
            : 'Account Pending Admin Approval'
      }
      headline={
        isVerified
          ? 'Account Approved'
          : isRejected
            ? 'Action Required'
            : 'Pending Approval'
      }
      subtitle={
        isVerified
          ? `Your ${isVendor ? 'Vendor' : 'Buyer'} account and KYC documents have been approved. Full workspace access is now unlocked.`
          : isRejected
            ? 'Your KYC submission requires updates before approval. Review the administrator note below and resubmit.'
            : `Your ${isVendor ? 'Vendor' : 'Buyer'} account and KYC documents have been submitted and are awaiting administrator approval.`
      }
    >
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="text-center space-y-3">
          <div
            className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center ${
              isVerified
                ? 'bg-emerald-50 text-emerald-700'
                : isRejected
                  ? 'bg-rose-50 text-rose-700'
                  : 'bg-[#D8F2F0] text-[#001237]'
            }`}
          >
            {isVerified ? (
              <ShieldCheck className="w-7 h-7" aria-hidden="true" />
            ) : isRejected ? (
              <XCircle className="w-7 h-7" aria-hidden="true" />
            ) : (
              <Clock className="w-7 h-7" aria-hidden="true" />
            )}
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-center">
              <StatusBadge
                label={
                  isVerified
                    ? 'Approved & Active'
                    : isRejected
                      ? 'KYC Rejected'
                      : 'Pending Admin Approval'
                }
                tone={isVerified ? 'success' : isRejected ? 'danger' : 'warning'}
                icon={isVerified ? 'verified' : isRejected ? 'error' : 'clock'}
              />
            </div>

            <h2 className="text-2xl font-bold text-[#001237] pt-1">
              {isVerified
                ? 'Welcome to Civora Marketplace'
                : isRejected
                  ? 'KYC Verification Not Approved'
                  : 'Your Account Is Under Review'}
            </h2>

            <p className="text-xs text-slate-500">
              Reference: <strong className="font-mono text-[#001237]">{kycDraft.reference}</strong> •{' '}
              <span className="inline-flex items-center gap-1 font-semibold text-[#001237]">
                {isVendor ? <Store className="w-3.5 h-3.5 text-[#4FAAA7]" /> : <Building2 className="w-3.5 h-3.5 text-[#4FAAA7]" />}
                {isVendor ? 'Vendor Account' : 'Buyer Account'}
              </span>
            </p>
          </div>
        </div>

        {/* Review Note if Approved or Rejected */}
        {kycDraft.reviewReason && (
          <div
            className={`rounded-2xl p-4 text-xs border ${
              isVerified
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-rose-50 border-rose-200 text-rose-950'
            }`}
          >
            <p className="font-bold mb-0.5">Administrator Note:</p>
            <p>{kycDraft.reviewReason}</p>
          </div>
        )}

        {/* Submitted Summary Card */}
        <div className="bg-[#F6F8FB] border border-slate-200 rounded-2xl p-4 space-y-2.5 text-xs">
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Applicant</span>
            <span className="font-bold text-[#001237] text-right">
              {kycDraft.fullName || 'New Applicant'}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">{isVendor ? 'Depot / Business' : 'Organization'}</span>
            <span className="font-bold text-[#001237] text-right">
              {kycDraft.organizationName || 'Submitted Profile'}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">Location</span>
            <span className="font-bold text-[#001237]">
              {kycDraft.locality}, {kycDraft.state}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-slate-500">ID Document</span>
            <span className="font-bold text-[#001237]">{kycDraft.idType}</span>
          </div>
          {kycDraft.cacNumber && (
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">CAC Registration</span>
              <span className="font-mono font-bold text-[#001237]">{kycDraft.cacNumber}</span>
            </div>
          )}
          <div className="pt-2 border-t border-slate-200 space-y-1.5">
            <span className="text-slate-500 block font-semibold">Submitted KYC Files:</span>
            <div className="flex flex-wrap gap-2">
              {kycDraft.uploadedDocs.length > 0 ? (
                kycDraft.uploadedDocs.map((d) => (
                  <span
                    key={d}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-emerald-800 font-medium"
                  >
                    <FileCheck className="w-3.5 h-3.5 shrink-0" /> {d}
                  </span>
                ))
              ) : (
                <span className="text-slate-500">Verification files recorded</span>
              )}
            </div>
          </div>
        </div>

        {/* Status-Driven Actions */}
        {isVerified ? (
          <div className="space-y-2.5">
            <Link
              href="/"
              onClick={handleActivateSession}
              className="w-full py-3.5 rounded-xl bg-[#001237] hover:bg-[#18243D] text-white text-sm font-bold transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>Go to Marketplace Home</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={isVendor ? '/vendor' : '/buyer/rfqs'}
              onClick={handleActivateSession}
              className="w-full py-3 rounded-xl border border-slate-300 text-[#001237] hover:bg-slate-50 text-xs font-bold transition-colors inline-flex items-center justify-center gap-2"
            >
              <span>Enter {isVendor ? 'Vendor Workbench' : 'Buyer Workspace'}</span>
            </Link>
          </div>
        ) : isRejected ? (
          <Link
            href="/kyc/verify"
            className="w-full py-3.5 rounded-xl bg-[#001237] hover:bg-[#18243D] text-white text-sm font-bold transition-colors inline-flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Update &amp; Resubmit KYC Documents</span>
          </Link>
        ) : (
          <div className="space-y-3">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-950 leading-relaxed">
              <strong>Workspace access locked while pending:</strong>{' '}
              {isVendor
                ? 'Your Vendor Storefront, Inventory, and RFQ Inbox will unlock automatically once an administrator approves your KYC.'
                : 'Creating RFQs, comparing quotes, and tracking orders will unlock automatically once an administrator approves your KYC.'}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Link
                href="/"
                className="py-3 px-4 rounded-xl border border-slate-300 text-[#001237] hover:bg-slate-50 text-xs font-bold text-center"
              >
                Browse Marketplace
              </Link>
              <Link
                href="/admin"
                className="py-3 px-4 rounded-xl bg-[#001237] hover:bg-[#18243D] text-white text-xs font-bold text-center inline-flex items-center justify-center gap-1.5"
              >
                <span>Open Admin Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </AuthJourneyShell>
  );
}
