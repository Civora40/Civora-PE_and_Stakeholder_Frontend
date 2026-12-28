'use client';

import React from 'react';
import Link from 'next/link';
import { Store, Package, FileText, BarChart3, ArrowRight, AlertTriangle } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { VendorScorecard } from '@/components/ui/StockAndShipping';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function VendorWorkbenchPage() {
  const { currentRole, switchRole, vendors, offers, rfqs, orders } = useMarketplace();
  const vendor = vendors.find((v) => v.id === 'vnd-lagos-core')!;
  const myOffers = offers.filter((o) => o.vendorId === vendor.id);
  const myRfqs = rfqs.filter((r) => r.targetVendorIds.includes(vendor.id) && r.status !== 'draft');
  const myOrders = orders.filter((o) => o.vendorId === vendor.id);

  const totalAvailable = myOffers.reduce((s, o) => s + o.availableQty, 0);
  const totalReserved = myOffers.reduce((s, o) => s + o.reservedQty, 0);

  if (currentRole !== 'mkt_vendor') {
    return (
      <div className="bg-white border border-amber-200 rounded-2xl p-8 text-center space-y-3 max-w-lg mx-auto">
        <AlertTriangle className="w-8 h-8 text-amber-600 mx-auto" />
        <h1 className="text-lg font-bold text-[#001237]">Vendor Capability Required</h1>
        <p className="text-xs text-slate-600">
          Your current preview role is <strong>{currentRole}</strong>. Existing Amijad or Buyer roles do not grant Vendor Workbench access (R18).
        </p>
        <button
          type="button"
          onClick={() => switchRole('mkt_vendor')}
          className="px-4 py-2 rounded-lg text-xs font-bold bg-[#001237] text-white"
        >
          Switch Preview Role to Vendor ({vendor.code})
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-[#4FAAA7]">
            Vendor Storefront &amp; Operations Workbench
          </p>
          <h1 className="text-2xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif] flex items-center gap-2">
            <Store className="w-6 h-6 text-[#4FAAA7]" /> {vendor.name}
          </h1>
          <p className="text-xs text-slate-600 mt-0.5">{vendor.address}</p>
        </div>
        <StatusBadge label={`Vendor Code: ${vendor.code}`} tone="info" icon="verified" />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <span className="text-xs text-slate-500">Available / Reserved Stock</span>
          <p className="text-2xl font-extrabold text-[#001237] mt-1">
            {totalAvailable} <span className="text-sm font-semibold text-slate-500">/ {totalReserved} res.</span>
          </p>
          <Link href="/vendor/inventory" className="text-xs font-bold text-[#3B68DE] hover:underline mt-2 inline-flex items-center gap-1">
            Manage stock <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <span className="text-xs text-slate-500">Incoming RFQs</span>
          <p className="text-2xl font-extrabold text-[#001237] mt-1">{myRfqs.length}</p>
          <Link href="/vendor/rfqs" className="text-xs font-bold text-[#3B68DE] hover:underline mt-2 inline-flex items-center gap-1">
            Open RFQ inbox <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <span className="text-xs text-slate-500">Active Fulfilment Orders</span>
          <p className="text-2xl font-extrabold text-[#001237] mt-1">{myOrders.length}</p>
          <Link href="/buyer/orders" className="text-xs font-bold text-[#3B68DE] hover:underline mt-2 inline-flex items-center gap-1">
            Inspect timelines <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <span className="text-xs text-slate-500">On-Time Delivery</span>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">{vendor.metrics.onTimeDeliveryRate}%</p>
          <Link href="/vendor/performance" className="text-xs font-bold text-[#3B68DE] hover:underline mt-2 inline-flex items-center gap-1">
            View scorecard <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link href="/vendor/inventory" className="bg-white border border-slate-200 hover:border-[#4FAAA7] rounded-2xl p-5 space-y-2 transition-colors">
          <Package className="w-5 h-5 text-[#4FAAA7]" />
          <h2 className="font-bold text-[#001237]">Stock &amp; Bulk Upload Preview</h2>
          <p className="text-xs text-slate-600">
            Update available, reserved, and returned inventory with timestamped freshness and CSV validation preview (R08, R15).
          </p>
        </Link>
        <Link href="/vendor/rfqs" className="bg-white border border-slate-200 hover:border-[#4FAAA7] rounded-2xl p-5 space-y-2 transition-colors">
          <FileText className="w-5 h-5 text-[#4FAAA7]" />
          <h2 className="font-bold text-[#001237]">Versioned RFQ Inbox &amp; Quoting</h2>
          <p className="text-xs text-slate-600">
            Acknowledge current RFQ versions (locking buyer edits) and submit itemized quotes with confirmed shipping (R10, R11).
          </p>
        </Link>
        <Link href="/vendor/performance" className="bg-white border border-slate-200 hover:border-[#4FAAA7] rounded-2xl p-5 space-y-2 transition-colors">
          <BarChart3 className="w-5 h-5 text-[#4FAAA7]" />
          <h2 className="font-bold text-[#001237]">Performance &amp; Verified Reviews</h2>
          <p className="text-xs text-slate-600">
            Review event-based delivery reliability, cancellation/return rates, and verified buyer ratings (R13, R14).
          </p>
        </Link>
      </div>

      <section className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#001237]">Current Storefront Reliability Summary</h2>
        <VendorScorecard vendor={vendor} />
      </section>
    </div>
  );
}
