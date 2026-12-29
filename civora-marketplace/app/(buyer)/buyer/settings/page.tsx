'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { PageHeader, SectionCard } from '@/components/dashboard/DashboardPrimitives';

export default function BuyerSettingsPage() {
  const { currentUser } = useMarketplace();
  const [quoteAlerts, setQuoteAlerts] = useState(true);
  const [deliveryAlerts, setDeliveryAlerts] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        breadcrumbs={[{ label: 'Overview', href: '/buyer' }, { label: 'Settings' }]}
        title="Buyer settings"
        subtitle="Manage your Civora Marketplace contact details and notification preferences. Separate from Amijad-Civora engineering workspaces."
      />

      {saved && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Preferences updated for this preview session.
        </div>
      )}

      <SectionCard title="Account profile" subtitle="Marketplace identity & organization details.">
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <dt className="text-slate-500">Full Name</dt>
            <dd className="font-bold text-[#001237] mt-0.5">{currentUser.name}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Work Email</dt>
            <dd className="font-bold text-[#001237] mt-0.5">{currentUser.email}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Organization</dt>
            <dd className="font-bold text-[#001237] mt-0.5">{currentUser.organizationName}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Billing Address</dt>
            <dd className="font-bold text-[#001237] mt-0.5">{currentUser.billingAddress}</dd>
          </div>
        </dl>
        <div className="pt-4 mt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="w-4 h-4" /> Marketplace Buyer KYC Active
          </span>
          <Link href="/kyc/status" className="text-xs font-bold text-[#001237] hover:text-[#4FAAA7]">
            View KYC verification status →
          </Link>
        </div>
      </SectionCard>

      <SectionCard title="Notification preferences">
        <form onSubmit={handleSave} className="space-y-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={quoteAlerts}
              onChange={(e) => setQuoteAlerts(e.target.checked)}
              className="mt-0.5 rounded border-slate-300"
            />
            <span className="text-xs text-slate-700">
              <strong className="block text-[#001237]">RFQ &amp; quotation updates</strong>
              Notify me when a supplier acknowledges an RFQ or submits a new quotation.
            </span>
          </label>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={deliveryAlerts}
              onChange={(e) => setDeliveryAlerts(e.target.checked)}
              className="mt-0.5 rounded border-slate-300"
            />
            <span className="text-xs text-slate-700">
              <strong className="block text-[#001237]">Delivery &amp; fulfilment alerts</strong>
              Notify me on dispatch, partial delivery, or arrival confirmation prompts.
            </span>
          </label>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
          >
            Save Preferences
          </button>
        </form>
      </SectionCard>
    </div>
  );
}
