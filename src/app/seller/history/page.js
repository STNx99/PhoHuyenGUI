"use client";

import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { SellerOrdersTable } from "@/components/saas/SellerOrdersTable";
import { useSaas } from "@/lib/saas-store";

export default function SellerHistoryPage() {
  const { orders } = useSaas();

  return (
    <DashboardLayout
      role="seller"
      title="Lịch sử đơn hàng"
      subtitle="Toàn bộ đơn hàng đã tiếp nhận và xử lý"
    >
      <SellerOrdersTable ordersList={orders} />
    </DashboardLayout>
  );
}
