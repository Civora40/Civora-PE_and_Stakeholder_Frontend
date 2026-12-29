'use client';

import React from 'react';
import Link from 'next/link';
import {
  FileText,
  Package,
  ArrowRight,
  Clock,
  Store,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  KpiCard,
  HeroMetricCard,
  DonutBreakdownCard,
  PillBarChartCard,
  SectionCard,
  formatWatDate,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge, rfqStatusMeta } from '@/components/ui/StatusBadge';
import { VendorScorecard } from '@/components/ui/StockAndShipping';

const LOW_STOCK_THRESHOLD = 120;

export default function VendorOverviewPage() {
  const { vendors, products, offers, rfqs, orders } = useMarketplace();
  const vendor = vendors.find((v) => v.id === 'vnd-lagos-core') || vendors[0];

  const myOffers = offers.filter((o) => o.vendorId === vendor.id);
  const myRfqs = rfqs.filter(
    (r) => r.targetVendorIds.includes(vendor.id) && r.status !== 'draft'
  );
  const newRfqs = myRfqs.filter((r) => r.status === 'submitted');
  const myQuotesAwaiting = myRfqs.flatMap((r) =>
    r.quotes.filter((q) => q.vendorId === vendor.id && q.status === 'submitted')
  );
  const myOrders = orders.filter((o) => o.vendorId === vendor.id);
  const activeFulfilments = myOrders.filter(
    (o) => !['delivered', 'cancelled', 'returned'].includes(o.currentStage)
  );
  const lowStockOffers = myOffers.filter((o) => o.availableQty <= LOW_STOCK_THRESHOLD);
  const totalAvailableUnits = myOffers.reduce((s, o) => s + o.availableQty, 0);
  const totalReservedUnits = myOffers.reduce((s, o) => s + o.reservedQty, 0);

  const priorityQueue = [
    ...newRfqs.map((r) => ({
      id: `ack-${r.id}`,
      badge: 'Pending Ack',
      tone: 'warning' as const,
      ref: r.reference,
      title: `${r.title} (${r.deliveryAddressSnapshot.locality}, ${r.deliveryAddressSnapshot.state})`,
      time: formatWatDate(r.submittedAt || r.updatedAt),
      href: '/vendor/rfqs',
      cta: 'Acknowledge',
    })),
    ...myRfqs
      .filter(
        (r) =>
          r.status === 'acknowledged' &&
          !r.quotes.some((q) => q.vendorId === vendor.id)
      )
      .map((r) => ({
        id: `quote-${r.id}`,
        badge: 'Quote Needed',
        tone: 'info' as const,
        ref: r.reference,
        title: `Prepare quotation for ${r.items.map((i) => `${i.quantity} ${i.unitOfMeasure} ${i.productName}`).join(', ')}`,
        time: formatWatDate(r.acknowledgedAt || r.updatedAt),
        href: '/vendor/rfqs',
        cta: 'Prepare quote',
      })),
    ...activeFulfilments.map((o) => ({
      id: `ord-${o.id}`,
      badge: 'Fulfilment',
      tone: 'info' as const,
      ref: o.orderNumber,
      title: `${o.itemsSummary} (${o.deliveredQty}/${o.orderedQty} ${o.unitOfMeasure} delivered)`,
      time: `Due ${o.expectedDeliveryDate}`,
      href: '/vendor/orders',
      cta: 'Update fulfilment',
    })),
    ...lowStockOffers.map((o) => {
      const prod = products.find((p) => p.id === o.productId);
      return {
        id: `stk-${o.id}`,
        badge: 'Low Stock',
        tone: 'danger' as const,
        ref: `${o.availableQty} ${o.unitOfMeasure}`,
        title: `${prod?.name || o.productId} — stock below threshold`,
        time: `Updated ${formatWatDate(o.stockUpdatedAt)}`,
        href: '/vendor/inventory',
        cta: 'Update stock',
      };
    }),
  ];

  const stockDonut = [
    { label: 'Healthy Stock SKUs', count: Math.max(0, myOffers.length - lowStockOffers.length), color: '#001237' },
    { label: 'Low Stock SKUs', count: lowStockOffers.length, color: '#4FAAA7' },
    { label: 'Open Assigned RFQs', count: myRfqs.length, color: '#18243D' },
    { label: 'Active Fulfilments', count: activeFulfilments.length, color: '#94A3B8' },
  ];

  const stockBars = myOffers.slice(0, 6).map((offer, idx) => {
    const prod = products.find((p) => p.id === offer.productId);
    const shortName = (prod?.name || offer.productId).split(' ').slice(0, 2).join(' ');
    return {
      label: shortName,
      value: offer.availableQty,
      highlight: idx === 0,
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={`${vendor.code} • ${vendor.verificationStatus === 'verified' ? 'Verified Supplier' : 'Pending Verification'}`}
        title="Vendor overview"
        subtitle="Manage your stock, respond to requests and fulfil orders."
        secondaryAction={
          <Link
            href="/vendor/rfqs"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 bg-white text-xs font-bold text-[#001237] hover:bg-slate-50"
          >
            <FileText className="w-3.5 h-3.5 text-[#4FAAA7]" />
            <span>Incoming RFQs</span>
          </Link>
        }
        primaryAction={
          <Link
            href="/vendor/inventory"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
          >
            <Package className="w-3.5 h-3.5 text-[#4FAAA7]" />
            <span>Manage Inventory</span>
          </Link>
        }
      />

      {/* Asymmetric Reference Bento KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="New RFQs"
          value={newRfqs.length}
          badge={newRfqs.length > 0 ? 'Ack Needed' : 'Clear'}
          subtext="Assigned awaiting acknowledgement"
          href="/vendor/rfqs"
          linkLabel="Inbox"
          tone="warning"
        />
        <KpiCard
          label="Quotes awaiting decision"
          value={myQuotesAwaiting.length}
          badge="Sent"
          subtext="Active buyer quotations"
          href="/vendor/quotes"
          linkLabel="Quotes"
          tone="teal"
        />
        <KpiCard
          label="Active fulfilments"
          value={activeFulfilments.length}
          badge={`${lowStockOffers.length} low stock`}
          subtext="Orders pending dispatch or receipt"
          href="/vendor/orders"
          linkLabel="Fulfil"
          tone="default"
        />
        <HeroMetricCard
          label="Available Yard Stock"
          value={`${totalAvailableUnits.toLocaleString('en-NG')} units`}
          subtext={`${totalReservedUnits} reserved across ${myOffers.length} active catalogue offer(s)`}
          href="/vendor/inventory"
          linkLabel="Update stock & CSV"
          icon={<Package className="w-4 h-4" />}
        />
      </div>

      {/* Middle Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5">
          <DonutBreakdownCard
            title="Operations Mix"
            centerLabel="Active items"
            items={stockDonut}
          />
        </div>
        <div className="lg:col-span-7">
          <PillBarChartCard
            title="Available Stock by Offer"
            subtitle="Physical available quantities (on-hand minus reserved) across your yard."
            badge={vendor.locality}
            bars={stockBars}
          />
        </div>
      </div>

      {/* Signature Dark-Header Recent Assigned RFQs Table */}
      <SectionCard
        title="Recent Assigned RFQs"
        subtitle="Scoped strictly to your supplier account — competitor quotations are never revealed."
        action={
          <Link
            href="/vendor/rfqs"
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#F4F6F9] hover:bg-[#D8F2F0] text-xs font-bold text-[#001237]"
          >
            <span>Open RFQ Inbox</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[620px]">
            <thead>
              <tr className="bg-[#001237] text-white text-[11px] font-semibold">
                <th className="py-3 pl-4 pr-3 rounded-l-xl">Reference</th>
                <th className="py-3 px-3">Requested Material</th>
                <th className="py-3 px-3">Delivery Area</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 pl-3 pr-4 rounded-r-xl text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {myRfqs.map((rfq) => {
                const meta = rfqStatusMeta(rfq.status);
                const summary = rfq.items
                  .map((i) => `${i.quantity} ${i.unitOfMeasure} ${i.productName}`)
                  .join(', ');
                return (
                  <tr key={rfq.id} className="hover:bg-[#F4F6F9]/70 transition-colors">
                    <td className="py-3.5 pl-4 pr-3 font-mono font-bold text-[#001237] whitespace-nowrap">
                      {rfq.reference}
                    </td>
                    <td className="py-3.5 px-3 max-w-[260px] truncate font-semibold text-[#001237]">
                      {summary}
                    </td>
                    <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                      {rfq.deliveryAddressSnapshot.locality}, {rfq.deliveryAddressSnapshot.state}
                    </td>
                    <td className="py-3.5 px-3 whitespace-nowrap">
                      <StatusBadge label={meta.label} tone={meta.tone} icon={meta.icon} />
                    </td>
                    <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
                      <Link
                        href="/vendor/rfqs"
                        className="font-bold text-[#001237] hover:text-[#4FAAA7]"
                      >
                        Respond →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </SectionCard>

      {/* Bottom Split: Priority Queue + Verified Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <SectionCard
            title="Priority queue"
            subtitle="Pending acknowledgements, open quotes, upcoming deliveries, and low stock."
          >
            {priorityQueue.length === 0 ? (
              <p className="text-xs text-slate-500">All operational queues are clear.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {priorityQueue.map((item) => (
                  <div
                    key={item.id}
                    className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <StatusBadge label={item.badge} tone={item.tone} />
                        <span className="font-mono text-[11px] font-bold text-slate-500">
                          {item.ref}
                        </span>
                        <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {item.time}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-[#001237] truncate">
                        {item.title}
                      </p>
                    </div>
                    <Link
                      href={item.href}
                      className="shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#F4F6F9] hover:bg-[#D8F2F0] text-xs font-bold text-[#001237]"
                    >
                      <span>{item.cta}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>

        <div className="lg:col-span-5">
          <SectionCard
            title="Verified performance summary"
            action={
              <Link href="/vendor/performance" className="text-xs font-bold text-[#001237] hover:text-[#4FAAA7]">
                Full scorecard
              </Link>
            }
          >
            {vendor.metrics.verifiedReviewsCount === 0 ? (
              <div className="text-center py-6 space-y-1.5">
                <Store className="w-6 h-6 text-slate-400 mx-auto" />
                <p className="text-xs font-bold text-[#001237]">Not enough transaction history</p>
                <p className="text-[11px] text-slate-500">
                  Verified performance metrics appear once completed orders are reviewed by buyers.
                </p>
              </div>
            ) : (
              <VendorScorecard vendor={vendor} />
            )}
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
