"use client";

import {
  CheckCircle2,
  ChefHat,
  ClipboardList,
  Clock,
  PackageCheck,
  Wallet,
} from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { StatCard } from "@/components/saas/StatusComponents";
import { SellerOrdersTable } from "@/components/saas/SellerOrdersTable";
import { useSaas } from "@/lib/saas-store";

export default function SellerDashboardPage() {
  const { orders, today } = useSaas();

  const todayOrders = orders.filter((o) => o.orderDate === today);
  const newOrders = todayOrders.filter((o) => o.status === "placed");
  const processingOrders = todayOrders.filter((o) =>
    ["accepted", "preparing", "delivering"].includes(o.status)
  );
  const readyOrders = todayOrders.filter((o) => o.status === "ready");
  const completedOrders = todayOrders.filter((o) =>
    ["completed", "delivered"].includes(o.status)
  );
  const unpaidOrders = todayOrders.filter((o) => !o.isPaid);

  return (
    <DashboardLayout
      role="seller"
      title="Tổng quan Seller / Bếp"
      subtitle={`Theo dõi đơn hàng hôm nay (${today}) và cập nhật tiến độ lên món`}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <StatCard
            title="Tổng đơn hôm nay"
            value={todayOrders.length}
            icon={ClipboardList}
            tone="neutral"
          />
          <StatCard
            title="Đơn mới"
            value={newOrders.length}
            icon={Clock}
            tone="orange"
          />
          <StatCard
            title="Đang xử lý"
            value={processingOrders.length}
            icon={ChefHat}
            tone="orange"
          />
          <StatCard
            title="Đã lên món"
            value={readyOrders.length}
            icon={PackageCheck}
            tone="green"
          />
          <StatCard
            title="Đã hoàn thành"
            value={completedOrders.length}
            icon={CheckCircle2}
            tone="green"
          />
          <StatCard
            title="Chưa thanh toán"
            value={unpaidOrders.length}
            icon={Wallet}
            tone="red"
          />
        </div>

        <SellerOrdersTable
          ordersList={todayOrders}
          title="Danh sách đơn hàng hôm nay"
        />
      </div>
    </DashboardLayout>
  );
}
