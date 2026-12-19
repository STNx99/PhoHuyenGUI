"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Clock, MapPin, ShoppingBag, User, XCircle } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import {
  PaymentStatus,
  StatusBadge,
} from "@/components/saas/StatusComponents";
import { OrderDetailDrawer } from "@/components/saas/OrderDetailDrawer";
import { ConfirmModal } from "@/components/saas/Controls";
import { EmptyState } from "@/components/saas/States";
import { useToast } from "@/components/saas/ToastProvider";
import { Button } from "@/components/ui/button";
import { useSaas } from "@/lib/saas-store";
import { formatVND } from "@/lib/api";

const TIMELINE_STEPS = [
  { key: "placed", label: "Đã đặt hàng" },
  { key: "accepted", label: "Đã tiếp nhận" },
  { key: "preparing", label: "Đang chuẩn bị" },
  { key: "ready", label: "Đã lên món" },
  { key: "delivering", label: "Đang giao / chờ nhận" },
  { key: "completed", label: "Đã hoàn thành" },
];

function getStepIndex(status) {
  if (status === "delivered") return 4;
  return TIMELINE_STEPS.findIndex((s) => s.key === status);
}

export default function CustomerOrdersPage() {
  const { toast } = useToast();
  const { orders, currentUser, cancelOrder } = useSaas();
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const myOrders = orders.filter((o) => o.customerName === currentUser.name);

  return (
    <DashboardLayout
      role="customer"
      title="Đơn hàng của tôi"
      subtitle="Theo dõi tiến độ lên món và trạng thái giao cơm"
      actions={
        <Link href="/customer/order">
          <Button
            size="sm"
            className="bg-emerald-600 text-white hover:bg-emerald-700"
          >
            Đặt thêm món
          </Button>
        </Link>
      }
    >
      {myOrders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Bạn chưa có đơn hàng nào"
          description="Hãy đặt suất cơm đầu tiên từ thực đơn hôm nay."
          action={
            <Link href="/customer/menu">
              <Button className="bg-emerald-600 text-white hover:bg-emerald-700">
                Xem menu hôm nay
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {myOrders.map((order) => {
            const isCancelled = order.status === "cancelled";
            const currentIdx = getStepIndex(order.status);

            return (
              <div
                key={order.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">
                        {order.id}
                      </span>
                      <StatusBadge status={order.status} />
                      <PaymentStatus isPaid={order.isPaid} />
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-slate-900">
                      {order.quantity}x {order.foodName}
                    </h3>
                    <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3.5" />
                        {order.orderDate} • {order.orderTime}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3.5" />
                        {order.addressName} — {order.floor}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <User className="size-3.5" />
                        Nhận cơm: {order.recipientName}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="text-xs text-slate-400">Tổng tiền</p>
                      <p className="text-lg font-bold text-emerald-700">
                        {formatVND(order.totalPrice)}
                      </p>
                    </div>
                    {!isCancelled &&
                      !order.isPrepared &&
                      !order.isPaid &&
                      order.status !== "completed" &&
                      order.status !== "delivered" && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
                          onClick={() => setCancelTarget(order)}
                        >
                          <XCircle className="size-3.5" />
                          Hủy đặt cơm
                        </Button>
                      )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedOrder(order)}
                    >
                      Chi tiết
                    </Button>
                  </div>
                </div>

                {/* Status Timeline */}
                {isCancelled ? (
                  <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                    <XCircle className="size-4 shrink-0" />
                    Đơn hàng này đã bị hủy.
                  </div>
                ) : (
                  <div className="overflow-x-auto pt-1">
                    <div className="grid min-w-[540px] grid-cols-6 gap-2">
                      {TIMELINE_STEPS.map((step, idx) => {
                        const done = idx <= currentIdx;
                        const active = idx === currentIdx;
                        return (
                          <div key={step.key} className="flex flex-col gap-1.5">
                            <div className="flex items-center gap-1.5">
                              <div
                                className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                                  done
                                    ? "bg-emerald-600 text-white"
                                    : "bg-slate-100 text-slate-400"
                                } ${active ? "ring-4 ring-emerald-100" : ""}`}
                              >
                                {done ? (
                                  <Check className="size-3.5" />
                                ) : (
                                  idx + 1
                                )}
                              </div>
                              <div
                                className={`h-0.5 flex-1 ${
                                  idx === TIMELINE_STEPS.length - 1
                                    ? "bg-transparent"
                                    : idx < currentIdx
                                    ? "bg-emerald-600"
                                    : "bg-slate-200"
                                }`}
                              />
                            </div>
                            <span
                              className={`text-[11px] font-medium ${
                                done ? "text-emerald-800" : "text-slate-400"
                              }`}
                            >
                              {step.label}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <OrderDetailDrawer
        order={selectedOrder}
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
      />

      <ConfirmModal
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        title="Hủy đặt cơm"
        description={`Bạn có chắc muốn hủy đơn ${cancelTarget?.foodName} (${cancelTarget?.id})?`}
        variant="destructive"
        confirmLabel="Xác nhận hủy"
        onConfirm={async () => {
          try {
            await cancelOrder(cancelTarget.id);
            toast({
              type: "info",
              title: "Đã hủy đặt cơm",
              description: `Đơn ${cancelTarget.id} đã được hủy.`,
            });
          } catch (err) {
            toast({
              type: "error",
              title: "Không thể hủy đơn",
              description: err?.message,
            });
          } finally {
            setCancelTarget(null);
          }
        }}
      />
    </DashboardLayout>
  );
}
