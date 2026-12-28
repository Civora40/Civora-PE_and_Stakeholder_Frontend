'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Plus,
  Trash2,
  Save,
  Send,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { DeliveryAddressPicker } from '@/components/ui/DeliveryAddressPicker';
import { RFQLineItem } from '@/types';

function RFQComposerInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { products, brands, vendors, selectedAddress, createRFQ } = useMarketplace();

  const preProductId = searchParams.get('productId') || 'prod-cement-3x';
  const preProduct = products.find((p) => p.id === preProductId) || products[0];
  const preVariantId = searchParams.get('variantId') || preProduct.variants[0].id;
  const preVariant =
    preProduct.variants.find((v) => v.id === preVariantId) || preProduct.variants[0];
  const preQty = Math.max(1, Number(searchParams.get('qty')) || 200);
  const preVendorId = searchParams.get('vendorId');
  const preSplit = searchParams.get('split') === 'true';

  const [title, setTitle] = useState<string>(
    `${selectedAddress.locality} Site — ${preProduct.name.split('(')[0].trim()}`
  );
  const [items, setItems] = useState<RFQLineItem[]>([
    {
      id: 'li-init-1',
      productId: preProduct.id,
      productName: preProduct.name,
      brandName: brands.find((b) => b.id === preProduct.brandId)?.name || 'Custom',
      variantId: preVariant.id,
      variantLabel: preVariant.label,
      unitOfMeasure: preVariant.unitOfMeasure,
      quantity: preQty,
      isCustomProduct: preProduct.isCustomRegistry,
    },
  ]);

  const [selectedVendorIds, setSelectedVendorIds] = useState<string[]>(
    preVendorId
      ? [preVendorId]
      : preSplit
        ? ['vnd-lagos-core', 'vnd-ikeja-prime']
        : ['vnd-lagos-core', 'vnd-ikeja-prime']
  );
  const [splitApproved, setSplitApproved] = useState<boolean>(preSplit);
  const [buyerNotes, setBuyerNotes] = useState<string>(
    'Please confirm batch freshness, haulage cost to site, and earliest delivery window.'
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleAddLineItem = () => {
    const fallback = products[1] || products[0];
    const v = fallback.variants[0];
    setItems((prev) => [
      ...prev,
      {
        id: `li-${Date.now()}`,
        productId: fallback.id,
        productName: fallback.name,
        brandName: brands.find((b) => b.id === fallback.brandId)?.name || 'Custom',
        variantId: v.id,
        variantLabel: v.label,
        unitOfMeasure: v.unitOfMeasure,
        quantity: 10,
      },
    ]);
  };

  const handleProductChange = (lineId: string, nextProdId: string) => {
    const prod = products.find((p) => p.id === nextProdId);
    if (!prod) return;
    const v = prod.variants[0];
    setItems((prev) =>
      prev.map((item) =>
        item.id === lineId
          ? {
              ...item,
              productId: prod.id,
              productName: prod.name,
              brandName: brands.find((b) => b.id === prod.brandId)?.name || 'Custom',
              variantId: v.id,
              variantLabel: v.label,
              unitOfMeasure: v.unitOfMeasure,
              isCustomProduct: prod.isCustomRegistry,
            }
          : item
      )
    );
  };

  const handleVariantChange = (lineId: string, nextVarId: string) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== lineId) return item;
        const prod = products.find((p) => p.id === item.productId);
        const v = prod?.variants.find((vr) => vr.id === nextVarId);
        if (!v) return item;
        return {
          ...item,
          variantId: v.id,
          variantLabel: v.label,
          unitOfMeasure: v.unitOfMeasure,
        };
      })
    );
  };

  const toggleVendor = (id: string) => {
    setSelectedVendorIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSave = (mode: 'draft' | 'submitted') => {
    setValidationError(null);
    if (!title.trim()) {
      setValidationError('Please provide a short RFQ title.');
      return;
    }
    if (items.length === 0) {
      setValidationError('Add at least one material line item.');
      return;
    }
    if (mode === 'submitted' && selectedVendorIds.length === 0) {
      setValidationError('Select at least one supplier before submitting.');
      return;
    }
    if (isSubmitting) return;
    setIsSubmitting(true);

    const created = createRFQ({
      title: title.trim(),
      status: mode,
      deliveryAddressSnapshot: selectedAddress,
      targetVendorIds: selectedVendorIds,
      splitSourcingApproved: splitApproved,
      splitAllocationPlan: splitApproved
        ? [
            { vendorId: 'vnd-lagos-core', vendorName: 'Surulere & Mushin Builders Depot', qty: 100 },
            { vendorId: 'vnd-ikeja-prime', vendorName: 'Ikeja Industrial Supply Co.', qty: 100 },
          ]
        : undefined,
      items,
      buyerNotes: buyerNotes.trim(),
      permissions:
        mode === 'draft'
          ? { canEdit: true, canDelete: true, canCancel: false }
          : {
              canEdit: true,
              canDelete: false,
              canCancel: true,
              editWindowExpiresAt: new Date(Date.now() + 6 * 3600000).toISOString(),
            },
    });

    router.push(`/buyer/rfqs/${created.id}`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Link href="/buyer/rfqs" className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#001237]">
        <ArrowLeft className="w-4 h-4" /> Back to My RFQs
      </Link>

      <div>
        <h1 className="text-2xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]">
          Create Request for Quotation (RFQ)
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Concise 4-step workflow. Save as an editable draft or submit a simulated RFQ preview (no live vendor notifications sent).
        </p>
      </div>

      {validationError && (
        <div role="alert" className="flex items-center gap-2 bg-rose-50 border border-rose-200 text-rose-900 rounded-xl px-4 py-3 text-xs font-semibold">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {/* Section 1: Materials & Quantities */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#001237]">
            1. Materials, Packaging &amp; Quantities
          </h2>
          <button
            type="button"
            onClick={handleAddLineItem}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#3B68DE] hover:underline"
          >
            <Plus className="w-3.5 h-3.5" /> Add Line Item
          </button>
        </div>

        <div>
          <label htmlFor="rfq-title" className="block text-xs font-semibold text-slate-700 mb-1">
            RFQ title *
          </label>
          <input
            id="rfq-title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div className="space-y-3">
          {items.map((line, idx) => {
            const prod = products.find((p) => p.id === line.productId) || products[0];
            return (
              <div
                key={line.id}
                className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
              >
                <div className="md:col-span-5">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Line {idx + 1} Material
                  </label>
                  <select
                    value={line.productId}
                    onChange={(e) => handleProductChange(line.id, e.target.value)}
                    className="w-full px-2.5 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-white"
                  >
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-4">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Packaging / Unit
                  </label>
                  <select
                    value={line.variantId}
                    onChange={(e) => handleVariantChange(line.id, e.target.value)}
                    className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    {prod.variants.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Qty ({line.unitOfMeasure}s)
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={line.quantity}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((x) =>
                          x.id === line.id
                            ? { ...x, quantity: Math.max(1, Number(e.target.value) || 1) }
                            : x
                        )
                      )
                    }
                    className="w-full px-2.5 py-2 text-xs font-bold border border-slate-300 rounded-lg bg-white"
                  />
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    disabled={items.length === 1}
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== line.id))}
                    aria-label={`Remove line ${idx + 1}`}
                    className="p-2 text-slate-400 hover:text-rose-600 disabled:opacity-30"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: Delivery Destination */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#001237]">
          2. Project Delivery Destination
        </h2>
        <DeliveryAddressPicker />
        <p className="text-[11px] text-slate-500">
          On submission, this address is saved as an immutable snapshot on the RFQ without altering your account registration profile.
        </p>
      </section>

      {/* Section 3: Vendors & Notes */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <h2 className="text-sm font-extrabold uppercase tracking-wider text-[#001237]">
          3. Invite Suppliers &amp; Delivery Notes
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {vendors.map((v) => {
            const checked = selectedVendorIds.includes(v.id);
            const excluded = v.excludedLocalities.includes(selectedAddress.locality);
            return (
              <label
                key={v.id}
                className={`flex items-start gap-2.5 p-3 rounded-xl border text-xs cursor-pointer ${
                  checked ? 'border-[#001237] bg-[#001237]/5' : 'border-slate-200 bg-white'
                } ${excluded ? 'opacity-60' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={excluded}
                  onChange={() => toggleVendor(v.id)}
                  className="mt-0.5 rounded"
                />
                <div className="min-w-0">
                  <p className="font-bold text-[#001237]">{v.name}</p>
                  <p className="text-[11px] text-slate-500">
                    {v.code} • {v.locality}
                    {excluded ? ` • Does not deliver to ${selectedAddress.locality}` : ''}
                  </p>
                </div>
              </label>
            );
          })}
        </div>

        <label className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-950 cursor-pointer">
          <input
            type="checkbox"
            checked={splitApproved}
            onChange={(e) => setSplitApproved(e.target.checked)}
            className="mt-0.5 rounded"
          />
          <span>
            <strong>Allow opt-in split sourcing across selected vendors</strong> (only if no single vendor holds full requested stock; no automatic allocation or inventory deduction).
          </span>
        </label>

        <div>
          <label htmlFor="rfq-notes" className="block text-xs font-semibold text-slate-700 mb-1">
            Technical / Delivery notes
          </label>
          <textarea
            id="rfq-notes"
            rows={3}
            value={buyerNotes}
            onChange={(e) => setBuyerNotes(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>
      </section>

      {/* Section 4: Review & Submit */}
      <section className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-2 text-xs text-slate-600">
          <CheckCircle2 className="w-4 h-4 text-[#4FAAA7] shrink-0 mt-0.5" />
          <span>
            Preview mode: Submitted RFQs stay editable until a vendor acknowledges or the server edit window expires (R10).
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold border border-slate-300 bg-white text-[#001237] hover:bg-slate-50"
          >
            <Save className="w-4 h-4" /> Save Draft
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSave('submitted')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#001237] text-white hover:bg-[#18243D]"
          >
            <Send className="w-4 h-4" /> Submit Preview RFQ
          </button>
        </div>
      </section>
    </div>
  );
}

export default function NewRFQPage() {
  return (
    <Suspense fallback={<div className="p-6 text-sm text-slate-500">Loading RFQ composer...</div>}>
      <RFQComposerInner />
    </Suspense>
  );
}
