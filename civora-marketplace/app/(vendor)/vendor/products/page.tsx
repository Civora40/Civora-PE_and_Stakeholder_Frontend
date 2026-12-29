'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Layers, Plus, CheckCircle2 } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  SectionCard,
  formatNgn,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ProductCategory } from '@/types';

export default function VendorProductsPage() {
  const { products, offers, brands, vendors, addCustomProduct } = useMarketplace();
  const vendor = vendors.find((v) => v.id === 'vnd-lagos-core') || vendors[0];
  const myOffers = offers.filter((o) => o.vendorId === vendor.id);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<ProductCategory>('Cement & Binders');
  const [variantLabel, setVariantLabel] = useState('25 kg bag');
  const [uom, setUom] = useState('bag');
  const [spec, setSpec] = useState('');
  const [submittedMsg, setSubmittedMsg] = useState<string | null>(null);

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addCustomProduct({
      name: name.trim(),
      brandId: brands[0]?.id || 'brd-dangote',
      category,
      summary: spec.trim() || 'Vendor-submitted registry candidate.',
      technicalSpec: spec.trim() || 'Pending specification verification.',
      standardRef: 'Pending review',
      variants: [
        {
          id: `var-custom-${Date.now()}`,
          label: variantLabel.trim() || 'Standard pack',
          unitOfMeasure: uom.trim() || 'unit',
          isCustom: true,
          skuSpec: spec.trim() || variantLabel,
        },
      ],
      submittedBy: vendor.name,
    });
    setSubmittedMsg(`Submitted "${name.trim()}" to the Central Product Registry moderation queue.`);
    setName('');
    setSpec('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Overview', href: '/vendor' }, { label: 'Products & Services' }]}
        title="Products & services"
        subtitle="Manage your offers against the central Civora product registry. Service listings do not invent physical warehouse stock."
        primaryAction={
          <Link
            href="/vendor/inventory"
            className="px-4 py-2.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
          >
            Manage Physical Stock
          </Link>
        }
      />

      {submittedMsg && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {submittedMsg}
        </div>
      )}

      <SectionCard
        title="Active product offers"
        subtitle="Linked to verified central registry items and packaging sizes (2 kg – 1,000 kg)."
      >
        <div className="overflow-x-auto -mx-5 px-5">
          <table className="w-full text-left border-collapse min-w-[620px]">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-2.5 pr-3">Product</th>
                <th className="py-2.5 pr-3">Variant / UOM</th>
                <th className="py-2.5 pr-3">Pricing Mode</th>
                <th className="py-2.5 pr-3">Lead Time</th>
                <th className="py-2.5">Registry Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {myOffers.map((offer) => {
                const prod = products.find((p) => p.id === offer.productId);
                const variant = prod?.variants.find((v) => v.id === offer.variantId);
                return (
                  <tr key={offer.id} className="hover:bg-slate-50/70">
                    <td className="py-3 pr-3 font-bold text-[#001237]">
                      {prod?.name || offer.productId}
                      <span className="block text-[11px] font-normal text-slate-500">
                        {prod?.category}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-slate-700">
                      {variant?.label || offer.unitOfMeasure}
                    </td>
                    <td className="py-3 pr-3 font-semibold text-[#001237]">
                      {formatNgn(offer.indicativeUnitPriceNgn)}
                    </td>
                    <td className="py-3 pr-3 text-slate-600">
                      {offer.estimatedLeadTimeDays} day(s)
                    </td>
                    <td className="py-3">
                      <StatusBadge
                        label={prod?.registryStatus === 'verified' ? 'Verified Registry' : 'Pending Moderation'}
                        tone={prod?.registryStatus === 'verified' ? 'success' : 'warning'}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard
        title="Service capabilities"
        subtitle="Quoted per project scope — no fictitious physical stock counts."
      >
        <div className="flex flex-wrap gap-2">
          {vendor.servicesOffered.map((svc) => (
            <span
              key={svc}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EEF2F7] text-[#001237] text-xs font-semibold"
            >
              <Layers className="w-3.5 h-3.5 text-[#4FAAA7]" /> {svc}
            </span>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="Suggest unlisted product for central registry"
        subtitle="New products enter admin moderation before becoming reusable across the marketplace."
      >
        <form onSubmit={handleSubmitCustom} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="prod-name" className="block text-xs font-semibold text-[#001237] mb-1">
              Product Name *
            </label>
            <input
              id="prod-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Polymer Modified Tile Adhesive"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl"
            />
          </div>
          <div>
            <label htmlFor="prod-cat" className="block text-xs font-semibold text-[#001237] mb-1">
              Category
            </label>
            <select
              id="prod-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as ProductCategory)}
              className="w-full px-3 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl"
            >
              <option>Cement &amp; Binders</option>
              <option>Waterproofing &amp; Admixtures</option>
              <option>Reinforcement &amp; Steel</option>
              <option>Aggregates &amp; Sand</option>
              <option>Equipment &amp; Services</option>
              <option>Others</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="prod-var" className="block text-xs font-semibold text-[#001237] mb-1">
                Package Size
              </label>
              <input
                id="prod-var"
                value={variantLabel}
                onChange={(e) => setVariantLabel(e.target.value)}
                placeholder="e.g., 2 kg tub"
                className="w-full px-3 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl"
              />
            </div>
            <div>
              <label htmlFor="prod-uom" className="block text-xs font-semibold text-[#001237] mb-1">
                Unit (UOM)
              </label>
              <input
                id="prod-uom"
                value={uom}
                onChange={(e) => setUom(e.target.value)}
                placeholder="bag / tub"
                className="w-full px-3 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl"
              />
            </div>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="prod-spec" className="block text-xs font-semibold text-[#001237] mb-1">
              Technical Specification / Notes
            </label>
            <input
              id="prod-spec"
              value={spec}
              onChange={(e) => setSpec(e.target.value)}
              placeholder="Grade, BS/NIS standard reference, or packaging notes"
              className="w-full px-3.5 py-2.5 text-sm bg-[#F6F8FB] border border-slate-200 rounded-xl"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
            >
              <Plus className="w-4 h-4 text-[#4FAAA7]" /> Submit for Registry Approval
            </button>
          </div>
        </form>
      </SectionCard>
    </div>
  );
}
