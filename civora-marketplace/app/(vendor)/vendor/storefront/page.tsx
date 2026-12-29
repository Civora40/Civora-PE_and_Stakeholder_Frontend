'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ExternalLink, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { PageHeader, SectionCard } from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function VendorStorefrontPage() {
  const { vendors, updateVendorProfile } = useMarketplace();
  const vendor = vendors.find((v) => v.id === 'vnd-lagos-core') || vendors[0];

  const [name, setName] = useState(vendor.name);
  const [phone, setPhone] = useState(vendor.contactPhone);
  const [policyNote, setPolicyNote] = useState(vendor.contactPolicyNote);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateVendorProfile(vendor.id, {
      name: name.trim() || vendor.name,
      contactPhone: phone.trim() || vendor.contactPhone,
      contactPolicyNote: policyNote.trim() || vendor.contactPolicyNote,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        breadcrumbs={[{ label: 'Overview', href: '/vendor' }, { label: 'Storefront' }]}
        title="Storefront profile"
        subtitle="Manage your public supplier listing. Vendor code and verification badge are managed strictly by Marketplace Admin."
        primaryAction={
          <Link
            href={`/vendors/${vendor.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
          >
            <span>Preview Public Storefront</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#4FAAA7]" />
          </Link>
        }
      />

      {saved && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Storefront details updated.
        </div>
      )}

      <SectionCard title="Read-only verification credentials">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] uppercase font-bold tracking-wider text-slate-400">
              Stable Vendor Code
            </p>
            <p className="font-mono text-lg font-extrabold text-[#001237]">{vendor.code}</p>
          </div>
          <StatusBadge
            label={vendor.verified ? 'Admin Verified Supplier' : 'Pending Verification'}
            tone={vendor.verified ? 'success' : 'warning'}
            icon={vendor.verified ? 'verified' : 'clock'}
          />
        </div>
        <p className="text-[11px] text-slate-500 mt-3 flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#4FAAA7]" />
          Verification status cannot be modified by vendors; updates require audited Marketplace Admin review.
        </p>
      </SectionCard>

      <SectionCard title="Public display & contact policy">
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="sf-name" className="block text-xs font-semibold text-[#001237] mb-1">
              Business Display Name
            </label>
            <input
              id="sf-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label htmlFor="sf-phone" className="block text-xs font-semibold text-[#001237] mb-1">
              Authorized Dispatch Contact Phone
            </label>
            <input
              id="sf-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label htmlFor="sf-policy" className="block text-xs font-semibold text-[#001237] mb-1">
              Contact &amp; Inquiry Policy Note
            </label>
            <textarea
              id="sf-policy"
              rows={2}
              value={policyNote}
              onChange={(e) => setPolicyNote(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
          >
            Save Storefront Changes
          </button>
        </form>
      </SectionCard>
    </div>
  );
}
