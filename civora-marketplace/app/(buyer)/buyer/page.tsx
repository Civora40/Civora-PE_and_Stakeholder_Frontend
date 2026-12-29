'use client';

import React from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  FileText,
  Receipt,
  Truck,
  CheckCircle2,
  MapPin,
  AlertTriangle,
  ArrowRight,
  Clock,
  Package,
} from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  KpiCard,
  HeroMetricCard,
  DonutBreakdownCard,
  PillBarChartCard,
  SectionCard,
  EmptyState,
  formatWatDate,
  formatNgn,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge, rfqStatusMeta, orderStageMeta } from '@/components/ui/StatusBadge';

export default function BuyerOverviewPage() {
  const { rfqs, orders, selectedAddress } = useMarketplace();

  const activeRfqs = rfqs.filter((r) =>
    ['submitted', 'acknowledged', 'quoted'].includes(r.status)
  );
  const pendingQuotes = rfqs.flatMap((r) =>
    r.quotes
      .filter((q) => q.status === 'submitted')
      .map((q) => ({ rfq: r, quote: q }))
  );
  const activeOrders = orders.filter(
    (o) => !['delivered', 'cancelled', 'returned'].includes(o.currentStage)
  );
  const completedOrders = orders.filter((o) => o.currentStage === 'delivered');

  const draftRfqs = rfqs.filter((r) => r.status === 'draft');
  const awaitingReceiptOrders = orders.filter((o) =>
    ['dispatched', 'partial_delivery'].includes(o.currentStage)
  );

  const confirmedOrderValue = orders.reduce((sum, o) => sum + o.confirmedTotalNgn, 0);

  const actionItems = [
    ...pendingQuotes.map(({ rfq, quote }) => ({
      id: `q-${quote.id}`,
      badge: quote.isPartialOffer ? 'Partial Quote' : 'Quote Ready',
      tone: (quote.isPartialOffer ? 'warning' : 'info') as 'warning' | 'info',
      reference: rfq.reference,
      title: `${quote.vendorName} quoted ${formatNgn(quote.landedTotalNgn)} (${quote.offeredQty} units)`,
      time: formatWatDate(quote.submittedAt),
      href: '/buyer/quotes',
      cta: 'Review quote',
    })),
    ...draftRfqs.map((r) => ({
      id: `d-${r.id}`,
      badge: 'Draft RFQ',
      tone: 'neutral' as const,
      reference: r.reference,
      title: `${r.title} — awaiting submission`,
      time: formatWatDate(r.updatedAt),
      href: `/buyer/rfqs/${r.id}`,
      cta: 'Continue draft',
    })),
    ...awaitingReceiptOrders.map((o) => ({
      id: `o-${o.id}`,
      badge: 'Delivery Active',
      tone: 'warning' as const,
      reference: o.orderNumber,
      title: `${o.itemsSummary} (${o.deliveredQty}/${o.orderedQty} ${o.unitOfMeasure} delivered)`,
      time: `Expected ${o.expectedDeliveryDate}`,
      href: `/buyer/orders/${o.id}`,
      cta: 'Track / confirm',
    })),
  ];

  const donutItems = [
    { label: 'Active RFQs', count: activeRfqs.length, color: '#001237' },
    { label: 'Quotes Awaiting Decision', count: pendingQuotes.length, color: '#4FAAA7' },
    { label: 'Orders In Transit', count: activeOrders.length, color: '#18243D' },
    { label: 'Completed Orders', count: completedOrders.length, color: '#94A3B8' },
  ];

  const stageBars = [
    { label: 'Draft', value: draftRfqs.length },
    { label: 'Submitted', value: rfqs.filter((r) => r.status === 'submitted').length },
    { label: 'Ack.', value: rfqs.filter((r) => r.status === 'acknowledged').length },
    { label: 'Quoted', value: rfqs.filter((r) => r.status === 'quoted').length, highlight: true },
    { label: 'Active', value: activeOrders.length },
    { label: 'Done', value: completedOrders.length },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Procurement overview"
        subtitle="Manage your requests, quotations and deliveries in one place."
        secondaryAction={
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 bg-white text-xs font-bold text-[#001237] hover:bg-slate-50 transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-[#4FAAA7]" aria-hidden="true" />
            <span>Browse Marketplace</span>
          </Link>
        }
        primaryAction={
          <Link
            href="/buyer/rfqs/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D] transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 text-[#4FAAA7]" aria-hidden="true" />
            <span>Create RFQ</span>
          </Link>
        }
      />

      {/* Reference-Style Asymmetric Bento KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          label="Active requests"
          value={activeRfqs.length}
          badge="Open"
          subtext="Submitted, acknowledged & quoted"
          href="/buyer/rfqs"
          linkLabel="My RFQs"
          tone="default"
        />
        <KpiCard
          label="Quotations awaiting decision"
          value={pendingQuotes.length}
          badge={pendingQuotes.length > 0 ? 'Action' : 'Clear'}
          subtext="Valid supplier quotes ready"
          href="/buyer/quotes"
          linkLabel="Compare"
          tone="teal"
        />
        <KpiCard
          label="Active / Completed orders"
          value={`${activeOrders.length} / ${completedOrders.length}`}
          badge="Fulfilment"
          subtext="In-transit vs receipt confirmed"
          href="/buyer/orders"
          linkLabel="Orders"
          tone="success"
        />
        <HeroMetricCard
          label="Confirmed Order Value"
          value={confirmedOrderValue > 0 ? formatNgn(confirmedOrderValue) : '₦0'}
          subtext={`Across ${orders.length} confirmed order(s) in current review dataset`}
          href="/buyer/tracking"
          linkLabel="Track all deliveries"
          icon={<Receipt className="w-4 h-4" />}
        />
      </div>

      {rfqs.length === 0 && orders.length === 0 ? (
        <EmptyState
          icon={<Package className="w-6 h-6" />}
          title="Start by searching the marketplace or creating your first request for quotation."
          description="Compare verified suppliers near your project site, request quotations with exact quantities and packaging sizes, and track deliveries from dispatch to receipt."
          primaryAction={
            <Link
              href="/buyer/rfqs/new"
              className="px-4 py-2.5 rounded-full bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
            >
              Create RFQ
            </Link>
          }
          secondaryAction={
            <Link
              href="/shop"
              className="px-4 py-2.5 rounded-full border border-slate-200 bg-white text-xs font-bold text-[#001237] hover:bg-slate-50"
            >
              Browse Marketplace
            </Link>
          }
        />
      ) : (
        <>
          {/* Middle Analytics Row: Segmented Donut + Rounded Pill Bar Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5">
              <DonutBreakdownCard
                title="Procurement Breakdown"
                centerLabel="Active items"
                items={donutItems}
              />
            </div>
            <div className="lg:col-span-7">
              <PillBarChartCard
                title="Procurement Stage Distribution"
                subtitle="Real counts across your current RFQs and confirmed orders."
                badge="Live Preview"
                bars={stageBars}
              />
            </div>
          </div>

          {/* Signature Dark-Header Recent Requests Table (Reference Bottom Style) */}
          <SectionCard
            title="Recent Requests Activity"
            subtitle="Track all your submitted RFQs, delivery localities, and current vendor response status."
            action={
              <Link
                href="/buyer/rfqs"
                className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#F4F6F9] hover:bg-[#D8F2F0] text-xs font-bold text-[#001237] transition-colors"
              >
                <span>View all RFQs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            }
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[660px]">
                <thead>
                  <tr className="bg-[#001237] text-white text-[11px] font-semibold">
                    <th className="py-3 pl-4 pr-3 rounded-l-xl">Reference</th>
                    <th className="py-3 px-3">Materials Summary</th>
                    <th className="py-3 px-3">Delivery Locality</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-3">Last Updated (WAT)</th>
                    <th className="py-3 pl-3 pr-4 rounded-r-xl text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {rfqs.slice(0, 6).map((rfq) => {
                    const meta = rfqStatusMeta(rfq.status);
                    const summary = rfq.items
                      .map((i) => `${i.quantity} ${i.unitOfMeasure} ${i.productName}`)
                      .join(', ');
                    return (
                      <tr key={rfq.id} className="hover:bg-[#F4F6F9]/70 transition-colors">
                        <td className="py-3.5 pl-4 pr-3 font-mono font-bold text-[#001237] whitespace-nowrap">
                          {rfq.reference}
                        </td>
                        <td className="py-3.5 px-3 max-w-[240px]">
                          <div className="flex items-center gap-2.5">
                            <span className="w-7 h-7 rounded-full bg-[#EEF2F7] text-[#001237] flex items-center justify-center shrink-0">
                              <FileText className="w-3.5 h-3.5" />
                            </span>
                            <span className="truncate font-semibold text-[#001237]" title={summary}>
                              {summary}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-slate-600 whitespace-nowrap">
                          {rfq.deliveryAddressSnapshot.locality}, {rfq.deliveryAddressSnapshot.state}
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <StatusBadge label={meta.label} tone={meta.tone} icon={meta.icon} />
                        </td>
                        <td className="py-3.5 px-3 text-slate-500 whitespace-nowrap">
                          {formatWatDate(rfq.updatedAt)}
                        </td>
                        <td className="py-3.5 pl-3 pr-4 text-right whitespace-nowrap">
                          <Link
                            href={`/buyer/rfqs/${rfq.id}`}
                            className="font-bold text-[#001237] hover:text-[#4FAAA7]"
                          >
                            Open →
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </SectionCard>

          {/* Bottom Split: Action Required + Active Site & Deliveries */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7">
              <SectionCard
                title="Action required"
                subtitle="Quotes awaiting decision, unsubmitted drafts, and deliveries in progress."
              >
                {actionItems.length === 0 ? (
                  <p className="text-xs text-slate-500">No urgent procurement actions pending.</p>
                ) : (
                  <div className="divide-y divide-slate-100">
                    {actionItems.map((item) => (
                      <div
                        key={item.id}
                        className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <StatusBadge label={item.badge} tone={item.tone} />
                            <span className="font-mono text-[11px] font-bold text-slate-500">
                              {item.reference}
                            </span>
                            <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" aria-hidden="true" /> {item.time}
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm font-semibold text-[#001237] truncate">
                            {item.title}
                          </p>
                        </div>
                        <Link
                          href={item.href}
                          className="shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-[#F4F6F9] hover:bg-[#D8F2F0] text-xs font-bold text-[#001237] transition-colors"
                        >
                          <span>{item.cta}</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <SectionCard
                title="Active delivery site"
                subtitle="Applies to new searches & RFQs only."
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="w-10 h-10 rounded-full bg-[#D8F2F0] text-[#001237] flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#001237]">{selectedAddress.label}</p>
                      <p className="text-xs text-slate-600">
                        {selectedAddress.locality}, {selectedAddress.state} • {selectedAddress.projectName}
                      </p>
                    </div>
                  </div>
                  <p className="text-[11px] text-slate-500 bg-[#F4F6F9] rounded-xl p-2.5 flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>Submitted RFQ and order delivery snapshots remain unchanged.</span>
                  </p>
                  <Link
                    href="/buyer/addresses"
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border border-slate-200 text-xs font-bold text-[#001237] hover:bg-[#F4F6F9]"
                  >
                    <span>Change / Add address</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </SectionCard>

              <SectionCard
                title="Deliveries in progress"
                action={
                  <Link href="/buyer/tracking" className="text-xs font-bold text-[#001237] hover:text-[#4FAAA7]">
                    Track all
                  </Link>
                }
              >
                {activeOrders.length === 0 ? (
                  <p className="text-xs text-slate-500 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" /> All deliveries completed.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {activeOrders.map((order) => {
                      const meta = orderStageMeta(order.currentStage);
                      return (
                        <div
                          key={order.id}
                          className="p-3.5 rounded-2xl bg-[#F4F6F9] flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-2">
                              <Truck className="w-3.5 h-3.5 text-[#4FAAA7] shrink-0" />
                              <span className="font-mono text-xs font-bold text-[#001237]">
                                {order.orderNumber}
                              </span>
                              <StatusBadge label={meta.label} tone={meta.tone} />
                            </div>
                            <p className="text-xs text-slate-600 truncate">
                              {order.deliveredQty}/{order.orderedQty} {order.unitOfMeasure} • ETA {order.expectedDeliveryDate}
                            </p>
                          </div>
                          <Link
                            href={`/buyer/orders/${order.id}`}
                            className="text-xs font-bold text-[#001237] hover:text-[#4FAAA7] shrink-0"
                          >
                            Track →
                          </Link>
                        </div>
                      );
                    })}
                  </div>
                )}
              </SectionCard>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
