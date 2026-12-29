'use client';

import React, { useState } from 'react';
import { Truck, CheckCircle2, PackageCheck, Split } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import {
  PageHeader,
  EmptyState,
  formatNgn,
  formatWatDate,
} from '@/components/dashboard/DashboardPrimitives';
import { StatusBadge, orderStageMeta } from '@/components/ui/StatusBadge';

export default function VendorOrdersPage() {
  const { orders, advanceVendorOrderStage } = useMarketplace();
  const vendorId = 'vnd-lagos-core';
  const myOrders = orders.filter((o) => o.vendorId === vendorId);

  const [partialQtyByOrder, setPartialQtyByOrder] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleDispatch = (orderId: string, orderNumber: string) => {
    advanceVendorOrderStage(orderId, 'dispatched', undefined, 'Dispatched from Lagos Core yard with waybill.');
    setFeedback(`Order ${orderNumber} marked as Dispatched.`);
  };

  const handlePartial = (orderId: string, orderNumber: string, maxQty: number) => {
    const qty = Number(partialQtyByOrder[orderId] || Math.floor(maxQty / 2));
    if (!qty || qty <= 0 || qty >= maxQty) {
      setFeedback(`Enter a valid partial quantity between 1 and ${maxQty - 1}.`);
      return;
    }
    advanceVendorOrderStage(
      orderId,
      'partial_delivery',
      qty,
      `Partial delivery of ${qty} units recorded; remaining ${maxQty - qty} units scheduled.`
    );
    setFeedback(`Recorded partial delivery (${qty}/${maxQty}) for ${orderNumber}.`);
  };

  const handleDelivered = (orderId: string, orderNumber: string, orderedQty: number) => {
    advanceVendorOrderStage(
      orderId,
      'delivered',
      orderedQty,
      'Full order delivered to site. Buyer receipt confirmation remains separate.'
    );
    setFeedback(`Order ${orderNumber} marked Delivered (awaiting buyer receipt confirmation).`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        breadcrumbs={[{ label: 'Overview', href: '/vendor' }, { label: 'Orders & Fulfilment' }]}
        title="Orders & fulfilment"
        subtitle="Update dispatch, partial delivery quantities, and site handover milestones. Buyer receipt confirmation is recorded separately by the buyer."
      />

      {feedback && (
        <div role="status" className="bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {feedback}
        </div>
      )}

      {myOrders.length === 0 ? (
        <EmptyState
          icon={<Truck className="w-6 h-6" />}
          title="No confirmed fulfilment orders yet"
          description="Accepted buyer quotations appear here with immutable agreed terms and delivery addresses."
        />
      ) : (
        <div className="space-y-4">
          {myOrders.map((order) => {
            const meta = orderStageMeta(order.currentStage);
            const isTerminal = ['delivered', 'cancelled', 'returned'].includes(order.currentStage);
            const remaining = Math.max(0, order.orderedQty - order.deliveredQty);

            return (
              <div
                key={order.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold text-[#001237]">
                        {order.orderNumber}
                      </span>
                      <span className="font-mono text-[11px] text-slate-400">
                        {order.rfqReference}
                      </span>
                      <StatusBadge label={meta.label} tone={meta.tone} />
                    </div>
                    <p className="text-sm font-bold text-[#001237]">{order.itemsSummary}</p>
                    <p className="text-xs text-slate-600">
                      Deliver to: <strong>{order.deliveryAddress.label}</strong> ({order.deliveryAddress.street},{' '}
                      {order.deliveryAddress.locality}, {order.deliveryAddress.state})
                    </p>
                  </div>

                  <div className="text-left md:text-right">
                    <p className="text-lg font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]">
                      {formatNgn(order.confirmedTotalNgn)}
                    </p>
                    <p className="text-xs text-slate-600">
                      Delivered: <strong>{order.deliveredQty} / {order.orderedQty} {order.unitOfMeasure}</strong>
                      {remaining > 0 && <span className="text-amber-700"> ({remaining} remaining)</span>}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Expected: {order.expectedDeliveryDate}
                    </p>
                  </div>
                </div>

                {/* Fulfilment Stage Controls */}
                {!isTerminal && (
                  <div className="pt-3 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {order.currentStage === 'accepted' && (
                        <button
                          type="button"
                          onClick={() => handleDispatch(order.id, order.orderNumber)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#001237] text-white text-xs font-bold hover:bg-[#18243D]"
                        >
                          <Truck className="w-3.5 h-3.5 text-[#4FAAA7]" /> Mark Dispatched
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDelivered(order.id, order.orderNumber, order.orderedQty)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#4FAAA7] text-[#001237] text-xs font-bold hover:bg-[#3f9794]"
                      >
                        <PackageCheck className="w-3.5 h-3.5" /> Mark Full Delivery
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <label htmlFor={`partial-${order.id}`} className="text-[11px] font-semibold text-slate-600">
                        Partial qty:
                      </label>
                      <input
                        id={`partial-${order.id}`}
                        type="number"
                        min={1}
                        max={order.orderedQty - 1}
                        value={partialQtyByOrder[order.id] ?? ''}
                        onChange={(e) =>
                          setPartialQtyByOrder((prev) => ({ ...prev, [order.id]: e.target.value }))
                        }
                        placeholder={`1–${order.orderedQty - 1}`}
                        className="w-24 px-2.5 py-1.5 text-xs bg-[#F6F8FB] border border-slate-200 rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => handlePartial(order.id, order.orderNumber, order.orderedQty)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-[#001237] hover:bg-slate-50"
                      >
                        <Split className="w-3.5 h-3.5 text-[#4FAAA7]" /> Record Partial
                      </button>
                    </div>
                  </div>
                )}

                {/* Latest Event */}
                {order.timeline.length > 0 && (
                  <div className="bg-[#F6F8FB] rounded-xl px-3.5 py-2.5 text-[11px] text-slate-600 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong>Latest event:</strong> {order.timeline[order.timeline.length - 1].title} —{' '}
                      {order.timeline[order.timeline.length - 1].description}
                    </span>
                    <span className="font-mono text-slate-400">
                      {formatWatDate(order.timeline[order.timeline.length - 1].timestamp)}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
