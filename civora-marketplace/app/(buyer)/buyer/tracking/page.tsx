'use client';

import React from 'react';
import Link from 'next/link';
import { Truck, CheckCircle2, Clock, AlertTriangle, ArrowRight } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  EmptyState,
  formatWatDate,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge, orderStageMeta } from '@/components/ui/StatusBadge';

export default function BuyerTrackingPage() {
  const { orders } = useMarketplace();

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Overview', href: '/buyer' }, { label: 'Track Procurement' }]}
        title="Track procurement"
        subtitle="Chronological actual milestones recorded by buyers and suppliers — no inferred GPS or automatic stage completion."
        primaryAction={
          <Link
            href="/buyer/orders"
            className="px-4 py-2.5 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
          >
            View All Orders
          </Link>
        }
      />

      {orders.length === 0 ? (
        <EmptyState
          icon={<Truck className="w-6 h-6" />}
          title="No orders to track yet"
          description="Once you accept a supplier quotation, every milestone from acknowledgement to confirmed site receipt will appear here."
          primaryAction={
            <Link href="/buyer/rfqs" className="px-4 py-2.5 rounded-xl bg-[#001237] text-white text-xs font-bold">
              View My RFQs
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const meta = orderStageMeta(order.currentStage);
            return (
              <section
                key={order.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#001237]">
                        {order.orderNumber}
                      </span>
                      <StatusBadge label={meta.label} tone={meta.tone} />
                    </div>
                    <p className="text-xs text-slate-600 mt-1">
                      {order.itemsSummary} • Supplier: <strong>{order.vendorName}</strong> ({order.vendorCode}) •{' '}
                      Delivered <strong>{order.deliveredQty}/{order.orderedQty} {order.unitOfMeasure}</strong>
                    </p>
                  </div>
                  <Link
                    href={`/buyer/orders/${order.id}`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EEF2F7] hover:bg-[#D8F2F0] text-xs font-bold text-[#001237] shrink-0"
                  >
                    <span>Order details &amp; receipt</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <ol className="space-y-3 relative pl-6 before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {order.timeline.map((ev) => (
                    <li key={ev.id} className="relative">
                      <span
                        className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full flex items-center justify-center border-2 border-white ${
                          ev.status === 'completed'
                            ? 'bg-emerald-600 text-white'
                            : ev.status === 'exception'
                              ? 'bg-rose-600 text-white'
                              : ev.status === 'current'
                                ? 'bg-[#4FAAA7] text-[#001237]'
                                : 'bg-slate-200 text-slate-500'
                        }`}
                      >
                        {ev.status === 'completed' ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : ev.status === 'exception' ? (
                          <AlertTriangle className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                      </span>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <p className="text-xs font-bold text-[#001237]">{ev.title}</p>
                        <span className="text-[11px] font-mono text-slate-500">
                          {ev.timestamp ? formatWatDate(ev.timestamp) : ev.plannedDate ? `Planned ${ev.plannedDate}` : 'Pending'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{ev.description}</p>
                      <p className="text-[11px] text-slate-400 mt-0.5">Actor: {ev.actor}</p>
                    </li>
                  ))}
                </ol>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
