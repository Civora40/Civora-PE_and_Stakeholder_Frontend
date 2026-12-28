'use client';

import React, { useState } from 'react';
import { MapPin, Plus, Archive, CheckCircle2, AlertCircle, Building2, Navigation } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function BuyerAddressesPage() {
  const {
    currentUser,
    addresses,
    selectedAddressId,
    setSelectedAddressId,
    addAddress,
    archiveAddress,
  } = useMarketplace();

  const [showForm, setShowForm] = useState(false);
  const [label, setLabel] = useState('');
  const [projectName, setProjectName] = useState('');
  const [street, setStreet] = useState('');
  const [locality, setLocality] = useState('Surulere');
  const [stateName, setStateName] = useState('Lagos');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [geoWarning, setGeoWarning] = useState<string | null>(null);

  const activeAddresses = addresses.filter((a) => !a.archived);
  const archivedAddresses = addresses.filter((a) => a.archived);

  const handleSimulateGeoDenied = () => {
    setGeoWarning(
      'Browser geolocation permission denied. Enter state, locality, and street address manually — distance estimates will use locality centroid.'
    );
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !street.trim()) return;
    addAddress({
      label: label.trim(),
      projectName: projectName.trim() || label.trim(),
      street: street.trim(),
      locality: locality.trim(),
      state: stateName.trim(),
      lat: locality === 'Ikeja' ? 6.5833 : locality === 'Lekki' ? 6.4474 : 6.4972,
      lng: locality === 'Lekki' ? 3.4723 : 3.3566,
      contactName: contactName.trim() || currentUser.name,
      contactPhone: contactPhone.trim() || '+234 800 000 0000',
      isDefault: true,
      serviceable: true,
      archived: false,
      hasPin: !geoWarning,
    });
    setLabel('');
    setProjectName('');
    setStreet('');
    setShowForm(false);
    setGeoWarning(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]">
            Project Delivery Address Book
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage delivery destinations independently of your corporate registration &amp; billing profile (R03).
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#001237] text-white hover:bg-[#18243D] shrink-0"
        >
          <Plus className="w-4 h-4" /> Add Project Site Address
        </button>
      </div>

      {/* Registration / Billing Separation Notice */}
      <div className="bg-blue-50/70 border border-blue-200 rounded-xl p-4 flex items-start gap-3 text-xs text-blue-950">
        <Building2 className="w-4 h-4 text-[#3B68DE] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <p className="font-bold">Account Registration &amp; Billing Address (Separate — Unchanged by Delivery Selection)</p>
          <p className="mt-0.5 text-blue-900">
            {currentUser.organizationName} • {currentUser.registrationAddress}
          </p>
        </div>
      </div>

      {/* Add Address Form */}
      {showForm && (
        <form onSubmit={handleCreate} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#001237]">New Delivery Destination</h2>
            <button
              type="button"
              onClick={handleSimulateGeoDenied}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#001237] border border-slate-300 rounded-lg px-2.5 py-1.5"
            >
              <Navigation className="w-3.5 h-3.5" /> Test Location Pin / Denied Geolocation
            </button>
          </div>

          {geoWarning && (
            <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{geoWarning}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="addr-label" className="block text-xs font-semibold text-slate-700 mb-1">
                Site label *
              </label>
              <input
                id="addr-label"
                required
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Yaba Stormwater Culvert Site"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="addr-project" className="block text-xs font-semibold text-slate-700 mb-1">
                Project name
              </label>
              <input
                id="addr-project"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g. Lagos Mainland Drainage Upgrade"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="addr-street" className="block text-xs font-semibold text-slate-700 mb-1">
                Street address &amp; gate instructions *
              </label>
              <input
                id="addr-street"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="e.g. 24 Herbert Macaulay Way, Gate B"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="addr-locality" className="block text-xs font-semibold text-slate-700 mb-1">
                Locality / LGA *
              </label>
              <select
                id="addr-locality"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="Surulere">Surulere</option>
                <option value="Ikeja">Ikeja</option>
                <option value="Lekki">Lekki</option>
                <option value="Yaba">Yaba</option>
                <option value="Victoria Island">Victoria Island</option>
              </select>
            </div>
            <div>
              <label htmlFor="addr-state" className="block text-xs font-semibold text-slate-700 mb-1">
                State *
              </label>
              <input
                id="addr-state"
                required
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="addr-contact" className="block text-xs font-semibold text-slate-700 mb-1">
                Site receiver name
              </label>
              <input
                id="addr-contact"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="Site Storekeeper / Engineer"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="addr-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                Site phone
              </label>
              <input
                id="addr-phone"
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+234 800 000 0000"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg text-xs font-bold bg-[#001237] text-white"
            >
              Save &amp; Select Delivery Site
            </button>
          </div>
        </form>
      )}

      {/* Active Delivery Addresses */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {activeAddresses.map((addr) => {
          const isSelected = addr.id === selectedAddressId;
          return (
            <div
              key={addr.id}
              className={`bg-white rounded-2xl p-5 border space-y-3 ${
                isSelected ? 'border-[#001237] ring-1 ring-[#001237]' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-bold text-[#001237] text-sm flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#4FAAA7]" /> {addr.label}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{addr.projectName}</p>
                </div>
                {isSelected ? (
                  <StatusBadge label="Active Site" tone="success" icon="check" />
                ) : (
                  <StatusBadge label="Serviceable" tone="neutral" />
                )}
              </div>

              <div className="text-xs text-slate-700 space-y-1">
                <p>{addr.street}, {addr.locality}, {addr.state}</p>
                <p className="text-slate-500">Receiver: {addr.contactName} ({addr.contactPhone})</p>
                {!addr.hasPin && (
                  <p className="text-amber-700 inline-flex items-center gap-1 font-medium">
                    <AlertCircle className="w-3.5 h-3.5" /> Missing exact map pin — locality centroid used
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  disabled={isSelected}
                  onClick={() => setSelectedAddressId(addr.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#4FAAA7] text-[#001237] disabled:opacity-40"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isSelected ? 'Selected for Discovery & RFQ' : 'Use for Delivery'}
                </button>
                {activeAddresses.length > 1 && (
                  <button
                    type="button"
                    onClick={() => archiveAddress(addr.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-rose-700"
                  >
                    <Archive className="w-3.5 h-3.5" /> Archive
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Archived Addresses */}
      {archivedAddresses.length > 0 && (
        <section className="space-y-2">
          <h2 className="text-sm font-bold text-slate-600">Archived Sites ({archivedAddresses.length})</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {archivedAddresses.map((addr) => (
              <div key={addr.id} className="bg-slate-100/80 border border-slate-200 rounded-xl p-4 text-xs text-slate-600 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-700">{addr.label}</p>
                  <p>{addr.street}, {addr.locality}</p>
                </div>
                <StatusBadge label="Archived" tone="neutral" />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
