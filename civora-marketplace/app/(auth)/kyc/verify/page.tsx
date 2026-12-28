'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  Upload,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  FileText,
} from 'lucide-react';
import { AuthJourneyShell } from '@/components/auth/AuthJourneyShell';
import { useMarketplace } from '@/lib/services/marketplace-context';

export default function KycVerifyStepPage() {
  const router = useRouter();
  const { kycDraft, updateKycDraft, submitKycApplication } = useMarketplace();
  const isVendor = kycDraft.role === 'mkt_vendor';

  const [idType, setIdType] = useState(kycDraft.idType || 'NIN Slip');
  const [idReference, setIdReference] = useState('');
  const [cacNumber, setCacNumber] = useState(kycDraft.cacNumber || '');
  const [tinNumber, setTinNumber] = useState(kycDraft.tinNumber || '');
  const [professionalId, setProfessionalId] = useState(kycDraft.professionalId || '');
  const [uploadedDocs, setUploadedDocs] = useState<string[]>(
    kycDraft.uploadedDocs.length > 0 ? kycDraft.uploadedDocs : []
  );
  const [attested, setAttested] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requiredDocs = isVendor
    ? ['Government_ID_Director.pdf', 'CAC_Registration_Certificate.pdf', 'Depot_Utility_Bill_Proof.pdf']
    : ['Government_ID_NIN_Passport.pdf', 'Corporate_or_COREN_Credential.pdf'];

  const handleToggleMockDoc = (docName: string) => {
    setUploadedDocs((prev) =>
      prev.includes(docName) ? prev.filter((d) => d !== docName) : [...prev, docName]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!idReference.trim()) {
      setError(`Please enter your ${idType} reference number.`);
      return;
    }
    if (isVendor && !cacNumber.trim()) {
      setError('Vendor KYC requires a valid CAC registration number (RC / BN).');
      return;
    }
    if (uploadedDocs.length === 0) {
      setError('Please attach at least one verification document (preview upload) to proceed.');
      return;
    }
    if (!attested) {
      setError('Please confirm the KYC compliance attestation before submitting.');
      return;
    }

    updateKycDraft({
      idType,
      cacNumber: cacNumber.trim() || undefined,
      tinNumber: tinNumber.trim() || undefined,
      professionalId: professionalId.trim() || undefined,
      uploadedDocs,
    });
    submitKycApplication();
    router.push('/kyc/pending');
  };

  return (
    <AuthJourneyShell
      currentStep={3}
      role={kycDraft.role}
      pillText={isVendor ? 'Step 3 of 3 • Vendor KYC' : 'Step 3 of 3 • Buyer KYC'}
      headline="Verify your Identity"
      subtitle={
        isVendor
          ? 'Submit CAC registration, director ID, and depot address proof to qualify for Verified Supplier status.'
          : 'Complete government ID verification so suppliers can trust your RFQs and procurement commitments.'
      }
    >
      <div className="max-w-md w-full mx-auto space-y-5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4FAAA7]">
            <ShieldCheck className="w-4 h-4 text-[#4FAAA7]" aria-hidden="true" />
            <span>{isVendor ? 'Mandatory Vendor KYC Verification' : 'Mandatory Buyer KYC Verification'}</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#001237]">
            Identity &amp; Document Check
          </h2>
          <p className="text-xs text-slate-500">
            Preview KYC route: no real ID numbers or files leave your browser in Phase 01.
          </p>
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-3.5 py-2.5 text-xs font-medium">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="kyc-id-type" className="block text-xs font-semibold text-[#001237] mb-1">
                Government ID Type *
              </label>
              <select
                id="kyc-id-type"
                value={idType}
                onChange={(e) => setIdType(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
              >
                <option>NIN Slip</option>
                <option>International Passport</option>
                <option>Driver&apos;s License</option>
                <option>Voter&apos;s Card</option>
              </select>
            </div>
            <div>
              <label htmlFor="kyc-id-num" className="block text-xs font-semibold text-[#001237] mb-1">
                ID Reference Number *
              </label>
              <input
                id="kyc-id-num"
                required
                value={idReference}
                onChange={(e) => setIdReference(e.target.value)}
                placeholder="Enter your ID number"
                className="w-full px-3 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
              />
            </div>
          </div>

          {isVendor ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="kyc-cac" className="block text-xs font-semibold text-[#001237] mb-1">
                  CAC Number (RC / BN) *
                </label>
                <input
                  id="kyc-cac"
                  required
                  value={cacNumber}
                  onChange={(e) => setCacNumber(e.target.value)}
                  placeholder="Enter your CAC number"
                  className="w-full px-3 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
                />
              </div>
              <div>
                <label htmlFor="kyc-tin" className="block text-xs font-semibold text-[#001237] mb-1">
                  Tax ID (TIN)
                </label>
                <input
                  id="kyc-tin"
                  value={tinNumber}
                  onChange={(e) => setTinNumber(e.target.value)}
                  placeholder="Enter your Tax ID (optional)"
                  className="w-full px-3 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
                />
              </div>
            </div>
          ) : (
            <div>
              <label htmlFor="kyc-prof" className="block text-xs font-semibold text-[#001237] mb-1">
                COREN / NSE / Company CAC Number (optional)
              </label>
              <input
                id="kyc-prof"
                value={professionalId}
                onChange={(e) => setProfessionalId(e.target.value)}
                placeholder="Enter your registration number (optional)"
                className="w-full px-3 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
              />
            </div>
          )}

          {/* Preview Document Upload Selector */}
          <div className="space-y-2">
            <span className="block text-xs font-semibold text-[#001237]">
              Upload Verification Documents (Preview) *
            </span>
            <div className="space-y-2">
              {requiredDocs.map((doc) => {
                const attached = uploadedDocs.includes(doc);
                return (
                  <button
                    key={doc}
                    type="button"
                    onClick={() => handleToggleMockDoc(doc)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between gap-2 text-xs transition-colors ${
                      attached
                        ? 'bg-[#D8F2F0]/60 border-[#4FAAA7] text-[#001237] font-semibold'
                        : 'bg-[#F6F8FB] border-dashed border-slate-300 text-slate-600 hover:border-[#4FAAA7]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 truncate">
                      {attached ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <Upload className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                      <span className="truncate">{doc}</span>
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider shrink-0">
                      {attached ? 'Attached' : 'Attach'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-[11px] text-slate-600 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={attested}
              onChange={(e) => setAttested(e.target.checked)}
              className="mt-0.5 rounded"
            />
            <span>
              I confirm these details are accurate and acknowledge that{' '}
              {isVendor
                ? 'vendor registration and verification are subject to Civora marketplace requirements.'
                : 'buyer identity verification is subject to Civora marketplace compliance checks.'}
            </span>
          </label>

          <div className="flex items-center justify-between gap-3 pt-1">
            <Link
              href="/kyc/profile"
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </Link>
            <button
              type="submit"
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 rounded-xl bg-[#001237] hover:bg-[#18243D] text-white text-sm font-bold transition-colors shadow-sm"
            >
              <FileText className="w-4 h-4" />
              <span>Submit KYC for Review</span>
            </button>
          </div>
        </form>
      </div>
    </AuthJourneyShell>
  );
}
