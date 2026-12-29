'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { PageHeader, SectionCard } from '@/components/dashboard/DashboardPrimitives';

export default function VendorSettingsPage() {
  const { currentUser } = useMarketplace();
  const [rfqAlerts, setRfqAlerts] = useState(true);
  const [lowStockAlerts, setLowStockAlerts] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        breadcrumbs={[{ label: 'Overview', href: '/vendor' }, { label: 'Settings' }]}
        title="Vendor settings"
        subtitle="Manage supplier contact and notification settings for your Civora Marketplace account."
      />

      {saved && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Vendor preferences updated.
        </div>
      )}

      <SectionCard title="Supplier account">
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <dt className="text-slate-500">Account Holder</dt>
            <dd className="font-bold text-[#001237] mt-0.5">{currentUser.name}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Email</dt>
            <dd className="font-bold text-[#001237] mt-0.5">{currentUser.email}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Organization</dt>
            <dd className="font-bold text-[#001237] mt-0.5">{currentUser.organizationName}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Vendor Code</dt>
            <dd className="font-mono font-bold text-[#001237] mt-0.5">
              {currentUser.vendorCode || 'CVM-LAG-104'}
            </dd>
          </div>
        </dl>
        <div className="pt-4 mt-4 border-t border-slate-100 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="w-4 h-4" /> Verified Supplier KYC Active
          </span>
          <Link href="/kyc/status" className="text-xs font-bold text-[#001237] hover:text-[#4FAAA7]">
            View KYC status →
          </Link>
        </div>
      </SectionCard>

      <SectionCard title="Operational alert preferences">
        <form onSubmit={handleSave} className="space-y-4">
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={rfqAlerts}
              onChange={(e) => setRfqAlerts(e.target.checked)}
              className="mt-0.5 rounded border-slate-300"
            />
            <span className="text-xs text-slate-700">
              <strong className="block text-[#001237]">Incoming RFQ alerts</strong>
              Notify me immediately when a buyer assigns a new RFQ to my yard.
            </span>
          </label>
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={lowStockAlerts}
              onChange={(e) => setLowStockAlerts(e.target.checked)}
              className="mt-0.5 rounded border-slate-300"
            />
            <span className="text-xs text-slate-700">
              <strong className="block text-[#001237]">Low-stock threshold warnings</strong>
              Warn when available physical stock drops below configured thresholds.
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
