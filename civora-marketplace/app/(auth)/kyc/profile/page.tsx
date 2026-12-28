'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowLeft, Building2, Store } from 'lucide-react';
import { AuthJourneyShell } from '@/components/auth/AuthJourneyShell';
import { useMarketplace } from '@/lib/services/marketplace-context';

export default function KycProfileStepPage() {
  const router = useRouter();
  const { kycDraft, updateKycDraft } = useMarketplace();
  const isVendor = kycDraft.role === 'mkt_vendor';

  const [organizationName, setOrganizationName] = useState(kycDraft.organizationName || '');
  const [locality, setLocality] = useState(kycDraft.locality || 'Surulere');
  const [stateName, setStateName] = useState(kycDraft.state || 'Lagos');
  const [roleTitle, setRoleTitle] = useState(isVendor ? 'Depot Operations Manager' : 'Project Engineer');
  const [serviceScope, setServiceScope] = useState('Cement, Steel & Aggregates');
  const [error, setError] = useState<string | null>(null);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!organizationName.trim() || !locality.trim()) {
      setError(
        isVendor
          ? 'Please enter your business/depot name and primary depot locality.'
          : 'Please enter your organization/company name and primary operating area.'
      );
      return;
    }
    updateKycDraft({
      organizationName: organizationName.trim(),
      locality: locality.trim(),
      state: stateName.trim(),
    });
    router.push('/kyc/verify');
  };

  return (
    <AuthJourneyShell
      currentStep={2}
      role={kycDraft.role}
      pillText={isVendor ? 'Step 2 of 3 • Depot Profile' : 'Step 2 of 3 • Organization Profile'}
      headline="Set up your Profile"
      subtitle={
        isVendor
          ? 'Provide your depot location and supply coverage before completing Vendor KYC verification.'
          : 'Confirm your organization profile. Project delivery addresses are managed independently after onboarding.'
      }
    >
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4FAAA7]">
            {isVendor ? <Store className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
            <span>{isVendor ? 'Vendor Business Profile' : 'Buyer Organization Profile'}</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#001237]">
            {isVendor ? 'Depot & Supply Details' : 'Profile & Registration Info'}
          </h2>
          <p className="text-xs text-slate-500">
            {isVendor
              ? 'Buyers use your depot locality to calculate straight-line proximity.'
              : 'Your corporate registration address stays separate from project delivery addresses (R03).'}
          </p>
        </div>

        {error && (
          <div role="alert" className="flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-3.5 py-2.5 text-xs font-medium">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleNext} className="space-y-4" noValidate>
          <div>
            <label htmlFor="kyc-org" className="block text-xs font-semibold text-[#001237] mb-1.5">
              {isVendor ? 'Registered Business / Depot Name *' : 'Organization / Engineering Firm *'}
            </label>
            <input
              id="kyc-org"
              required
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              placeholder={
                isVendor ? 'Enter your business or depot name' : 'Enter your organization name'
              }
              className="w-full px-3.5 py-3 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="kyc-state" className="block text-xs font-semibold text-[#001237] mb-1.5">
                State *
              </label>
              <input
                id="kyc-state"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full px-3.5 py-3 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
              />
            </div>
            <div>
              <label htmlFor="kyc-locality" className="block text-xs font-semibold text-[#001237] mb-1.5">
                {isVendor ? 'Primary Depot Locality *' : 'Primary Office Locality *'}
              </label>
              <select
                id="kyc-locality"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full px-3.5 py-3 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
              >
                <option value="Surulere">Surulere</option>
                <option value="Ikeja">Ikeja</option>
                <option value="Lekki">Lekki</option>
                <option value="Orile / Apapa">Orile / Apapa</option>
                <option value="Victoria Island">Victoria Island</option>
                <option value="Yaba">Yaba</option>
              </select>
            </div>
          </div>

          {isVendor ? (
            <div>
              <label htmlFor="kyc-scope" className="block text-xs font-semibold text-[#001237] mb-1.5">
                Primary Supply Categories
              </label>
              <select
                id="kyc-scope"
                value={serviceScope}
                onChange={(e) => setServiceScope(e.target.value)}
                className="w-full px-3.5 py-3 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
              >
                <option>Cement, Steel &amp; Aggregates</option>
                <option>Waterproofing &amp; Construction Chemicals</option>
                <option>Equipment Hire &amp; Haulage Fleet</option>
                <option>Plumbing, Electrical &amp; Finishes</option>
              </select>
            </div>
          ) : (
            <div>
              <label htmlFor="kyc-role-title" className="block text-xs font-semibold text-[#001237] mb-1.5">
                Procurement Role
              </label>
              <select
                id="kyc-role-title"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                className="w-full px-3.5 py-3 text-sm bg-[#F6F8FB] border border-slate-200/80 rounded-xl text-[#001237] focus:bg-white focus:outline-none focus-visible:outline-none focus:ring-0"
              >
                <option>Project Engineer</option>
                <option>Procurement Officer</option>
                <option>Site Manager / Contractor</option>
                <option>Quantity Surveyor</option>
              </select>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            <Link
              href={isVendor ? '/register?role=vendor' : '/register'}
              className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </Link>
            <button
              type="submit"
              className="flex-1 py-3.5 rounded-xl bg-[#001237] hover:bg-[#18243D] text-white text-sm font-bold transition-colors shadow-sm"
            >
              Continue to KYC Verification
            </button>
          </div>
        </form>
      </div>
    </AuthJourneyShell>
  );
}
