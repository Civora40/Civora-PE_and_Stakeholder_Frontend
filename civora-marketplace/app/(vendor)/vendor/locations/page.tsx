'use client';

import React, { useState } from 'react';
import { MapPin, CheckCircle2 } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { PageHeader, SectionCard } from '@/components/dashboard/DashboardPrimitives';

export default function VendorLocationsPage() {
  const { vendors, updateVendorProfile } = useMarketplace();
  const vendor = vendors.find((v) => v.id === 'vnd-lagos-core') || vendors[0];

  const [address, setAddress] = useState(vendor.address);
  const [locality, setLocality] = useState(vendor.locality);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateVendorProfile(vendor.id, {
      address: address.trim() || vendor.address,
      locality: locality.trim() || vendor.locality,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        breadcrumbs={[{ label: 'Overview', href: '/vendor' }, { label: 'Locations & Delivery' }]}
        title="Locations & delivery coverage"
        subtitle="Configure your fulfilment yard address and service coverage. Delivery pricing is supplied per quotation or approved estimate only."
      />

      {saved && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> Fulfilment yard details saved.
        </div>
      )}

      <SectionCard title="Primary fulfilment yard">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="loc-locality" className="block text-xs font-semibold text-[#001237] mb-1">
                Locality / Corridor
              </label>
              <input
                id="loc-locality"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#001237] mb-1">
                Coordinates (Consent Verified)
              </label>
              <div className="px-3.5 py-2.5 text-sm bg-slate-100 border border-slate-200 rounded-xl font-mono text-slate-600">
                {vendor.lat.toFixed(4)}, {vendor.lng.toFixed(4)}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="loc-address" className="block text-xs font-semibold text-[#001237] mb-1">
              Street Address
            </label>
            <input
              id="loc-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
          >
            Update Yard Address
          </button>
        </form>
      </SectionCard>

      <SectionCard title="Serviceable states & exclusions">
        <div className="space-y-3 text-xs">
          <div>
            <p className="font-bold text-[#001237] mb-1.5">Serviceable States</p>
            <div className="flex flex-wrap gap-2">
              {vendor.serviceableStates.map((st) => (
                <span
                  key={st}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#D8F2F0] text-[#001237] font-semibold"
                >
                  <MapPin className="w-3 h-3" /> {st}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="font-bold text-[#001237] mb-1.5">Excluded Localities</p>
            {vendor.excludedLocalities.length === 0 ? (
              <p className="text-slate-500">None configured.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {vendor.excludedLocalities.map((loc) => (
                  <span key={loc} className="px-3 py-1 rounded-lg bg-rose-50 text-rose-800 font-semibold">
                    {loc}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
