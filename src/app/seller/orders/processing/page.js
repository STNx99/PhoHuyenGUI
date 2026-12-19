"use client";

import { useMemo } from "react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { SellerOrdersTable } from "@/components/saas/SellerOrdersTable";
import { useSaas } from "@/lib/saas-store";

export default function SellerProcessingOrdersPage() {
  const { orders, today } = useSaas();

  // Only show orders that are already prepared (isPrepared === true) AND awaiting payment (!isPaid)
  const processingOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.orderDate === today &&
          o.isPrepared === true &&
          o.isPaid === false &&
          o.status !== "cancelled"
      ),
    [orders, today]
  );

  return (
    <DashboardLayout
      role="seller"
      title="Đơn hàng đang xử lý"
      subtitle="Hiển thị các món đã làm xong và đang chờ khách thanh toán"
    >
      <SellerOrdersTable ordersList={processingOrders} />
    </DashboardLayout>
  );
}
