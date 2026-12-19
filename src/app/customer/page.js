"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Clock,
  MapPin,
  ShoppingBag,
  Sparkles,
  Utensils,
} from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { MenuCard } from "@/components/saas/MenuCard";
import { OrderCard } from "@/components/saas/OrderCard";
import { EmptyState, LoadingState } from "@/components/saas/States";
import { Button } from "@/components/ui/button";
import { MENU_STATUS_CONFIG, useSaas } from "@/lib/saas-store";

export default function CustomerDashboardPage() {
  const router = useRouter();
  const {
    today,
    currentUser,
    foods,
    foodsLoading,
    dailyMenus,
    orders,
    locations,
    defaultDeliveryProfile,
  } = useSaas();

  const todayMenu = dailyMenus[today];
  const menuStatus = todayMenu?.status || "not_updated";
  const menuStatusInfo = MENU_STATUS_CONFIG[menuStatus];

  const todayFoods = todayMenu?.itemIds?.length
    ? foods.filter((f) => todayMenu.itemIds.includes(f.id))
    : foods;

  const myOrders = orders.filter((o) => o.customerName === currentUser.name);
  const currentOrder = myOrders.find(
    (o) => !["completed", "cancelled"].includes(o.status)
  );
  const recentOrders = myOrders.slice(0, 3);

  const defaultLocation = locations.find(
    (l) => l.id === defaultDeliveryProfile?.addressId
  );

  return (
    <DashboardLayout
      role="customer"
      title={`Xin chào, ${currentUser.name}`}
      subtitle="Đặt cơm trưa nhanh chóng, theo dõi đơn hàng theo thời gian thực"
      actions={
        <Link href="/customer/order">
          <Button
            size="sm"
            className="bg-emerald-600 text-white hover:bg-emerald-700"
          >
            Đặt cơm ngay
          </Button>
        </Link>
      }
    >
      <div className="space-y-6">
        {/* Top Notice & Default Location */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-emerald-200 bg-white p-4 shadow-2xs lg:col-span-2">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                  <Clock className="size-3.5" />
                  Thời gian nhận đặt món: 09:00 – 10:45
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  {menuStatusInfo.label}
                </h2>
                <p className="text-xs text-slate-500">
                  {menuStatusInfo.description} Chốt đơn lúc{" "}
                  <strong className="text-slate-700">10:45 sáng</strong> để bếp
                  chuẩn bị kịp giờ trưa.
                </p>
              </div>
              <Link href="/customer/menu">
                <Button variant="outline" size="sm">
                  Xem toàn bộ menu
                  <ArrowRight className="size-3.5" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <MapPin className="size-3.5 text-emerald-600" />
                Vị trí nhận cơm mặc định
              </span>
              <Link
                href="/customer/profile"
                className="text-xs font-medium text-emerald-700 hover:underline"
              >
                Chỉnh sửa
              </Link>
            </div>
            {defaultDeliveryProfile ? (
              <div className="mt-2.5 space-y-1">
                <p className="text-sm font-bold text-slate-900">
                  {defaultDeliveryProfile.recipientName}
                </p>
                <p className="text-xs text-slate-600">
                  {defaultLocation?.name || "Tòa nhà A"} •{" "}
                  <strong>{defaultDeliveryProfile.floor}</strong>
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs text-amber-700">
                Chưa thiết lập vị trí mặc định.
              </p>
            )}
          </div>
        </div>

        {/* Current Order & Recent History */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-600">
                <ShoppingBag className="size-4 text-emerald-600" />
                Đơn hàng hiện tại
              </h2>
              <Link
                href="/customer/orders"
                className="text-xs font-medium text-emerald-700 hover:underline"
              >
                Theo dõi chi tiết
              </Link>
            </div>
            {currentOrder ? (
              <OrderCard
                order={currentOrder}
                onClick={() => router.push("/customer/orders")}
              />
            ) : (
              <EmptyState
                icon={AlertCircle}
                title="Chưa có đơn hàng đang xử lý"
                description="Bạn chưa đặt suất cơm nào đang chờ giao hôm nay."
                action={
                  <Link href="/customer/order">
                    <Button
                      size="sm"
                      className="bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                      Đặt cơm ngay
                    </Button>
                  </Link>
                }
              />
            )}
          </div>

          <div className="space-y-3 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-600">
                <Sparkles className="size-4 text-emerald-600" />
                Lịch sử đặt cơm gần đây
              </h2>
              <Link
                href="/customer/history"
                className="text-xs font-medium text-emerald-700 hover:underline"
              >
                Xem tất cả
              </Link>
            </div>
            <div className="space-y-3">
              {recentOrders.map((ord) => (
                <OrderCard
                  key={ord.id}
                  order={ord}
                  onClick={() => router.push("/customer/orders")}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Today's Menu */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Utensils className="size-5 text-emerald-600" />
                Menu cơm hôm nay ({today})
              </h2>
              <p className="text-xs text-slate-500">
                Chọn món bạn thích để đặt nhanh. Các món đã hết sẽ được đánh dấu
                và vô hiệu hóa.
              </p>
            </div>
          </div>

          {foodsLoading ? (
            <LoadingState message="Đang tải thực đơn hôm nay..." />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {todayFoods.map((food) => (
                <MenuCard
                  key={food.id}
                  food={food}
                  onOrder={(f) => router.push(`/customer/order?foodId=${f.id}`)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
