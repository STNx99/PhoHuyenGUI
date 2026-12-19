"use client";

import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { SellerOrdersTable } from "@/components/saas/SellerOrdersTable";
import { useSaas } from "@/lib/saas-store";

export default function SellerNewOrdersPage() {
  const { orders, today } = useSaas();
  const todayOrders = orders.filter((o) => o.orderDate === today);

  return (
    <DashboardLayout
      role="seller"
      title="Đơn hàng mới"
      subtitle="Các đơn hàng mới tiếp nhận cần bếp xác nhận"
    >
      <SellerOrdersTable
        ordersList={todayOrders}
        initialStatusFilter="placed"
      />
    </DashboardLayout>
  );
}
