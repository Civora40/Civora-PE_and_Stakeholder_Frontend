'use client';

import React from 'react';
import Link from 'next/link';
import { Truck, ArrowRight, Star } from 'lucide-react';
import { useMarketplace } from '@/lib/services/marketplace-context';
import { formatNgn } from '@/lib/mock-data/fixtures';
import { StatusBadge, orderStageMeta } from '@/components/ui/StatusBadge';

export default function BuyerOrdersPage() {
  const { orders } = useMarketplace();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#001237] font-['Encode_Sans_Condensed',sans-serif]">
          Procurement Orders &amp; Delivery Tracking
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Track timestamped fulfilment milestones, partial deliveries, waybills, and submit verified vendor reviews after delivery confirmation (R11, R13, R16).
        </p>
      </div>

      <div className="space-y-4">
        {orders.map((order) => {
          const meta = orderStageMeta(order.currentStage);
          return (
            <div
              key={order.id}
              className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#001237]">{order.orderNumber}</span>
                  <span className="text-xs text-slate-400">from {order.rfqReference}</span>
                  <StatusBadge label={meta.label} tone={meta.tone} icon={meta.icon} />
                  {order.eligibleForReview && (
                    <StatusBadge label="Eligible for Verified Review" tone="info" icon="check" />
                  )}
                </div>
                <h2 className="text-base font-bold text-[#001237]">{order.itemsSummary}</h2>
                <p className="text-xs text-slate-600">
                  Supplier: <strong>{order.vendorName} ({order.vendorCode})</strong> • Delivered:{' '}
                  <strong>
                    {order.deliveredQty} / {order.orderedQty} {order.unitOfMeasure}s
                  </strong>
                </p>
                <p className="text-[11px] text-slate-500">
                  Destination: {order.deliveryAddress.label} ({order.deliveryAddress.locality}) • Confirmed Total:{' '}
                  <strong>{formatNgn(order.confirmedTotalNgn)}</strong>
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {order.eligibleForReview && (
                  <Link
                    href={`/buyer/orders/${order.id}#review`}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-[#4FAAA7] text-[#001237]"
                  >
                    <Star className="w-3.5 h-3.5" /> Review Vendor
                  </Link>
                )}
                <Link
                  href={`/buyer/orders/${order.id}`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-[#001237] text-white hover:bg-[#18243D]"
                >
                  <Truck className="w-3.5 h-3.5" /> Track Timeline <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
