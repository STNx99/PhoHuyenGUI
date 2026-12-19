"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, Utensils } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { MenuCard } from "@/components/saas/MenuCard";
import { FilterDropdown, SearchInput } from "@/components/saas/Controls";
import { EmptyState, LoadingState } from "@/components/saas/States";
import { MENU_STATUS_CONFIG, useSaas } from "@/lib/saas-store";

export default function CustomerMenuPage() {
  const router = useRouter();
  const { today, foods, foodsLoading, dailyMenus } = useSaas();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [availabilityFilter, setAvailabilityFilter] = useState("all");

  const todayMenu = dailyMenus[today];
  const menuStatus = todayMenu?.status || "not_updated";
  const statusInfo = MENU_STATUS_CONFIG[menuStatus];

  const todayFoods = useMemo(() => {
    const base = todayMenu?.itemIds?.length
      ? foods.filter((f) => todayMenu.itemIds.includes(f.id))
      : foods;

    return base.filter((f) => {
      const term = search.trim().toLowerCase();
      const matchSearch =
        !term ||
        f.name.toLowerCase().includes(term) ||
        (f.description && f.description.toLowerCase().includes(term));
      const matchCat = category === "all" || f.category === category;
      const isAvail = f.isAvailable !== false;
      const matchAvail =
        availabilityFilter === "all" ||
        (availabilityFilter === "available" && isAvail) ||
        (availabilityFilter === "sold_out" && !isAvail);
      return matchSearch && matchCat && matchAvail;
    });
  }, [foods, todayMenu, search, category, availabilityFilter]);

  const categories = useMemo(
    () => Array.from(new Set(foods.map((f) => f.category).filter(Boolean))),
    [foods]
  );

  return (
    <DashboardLayout
      role="customer"
      title="Menu hôm nay"
      subtitle={`Thực đơn áp dụng ngày ${today}`}
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3">
          <div className="flex items-center gap-2.5">
            <CalendarDays className="size-5 text-emerald-600" />
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {statusInfo.label}
              </p>
              <p className="text-xs text-slate-500">{statusInfo.description}</p>
            </div>
          </div>
          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
            {todayFoods.filter((f) => f.isAvailable !== false).length} món còn phục vụ
          </span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Tìm món ăn theo tên hoặc mô tả..."
            className="w-full sm:max-w-sm"
          />
          <div className="flex flex-wrap items-center gap-2">
            <FilterDropdown
              label="Danh mục"
              value={category}
              onChange={setCategory}
              options={[
                { value: "all", label: "Tất cả danh mục" },
                ...categories.map((c) => ({ value: c, label: c })),
              ]}
            />
            <FilterDropdown
              label="Trạng thái"
              value={availabilityFilter}
              onChange={setAvailabilityFilter}
              options={[
                { value: "all", label: "Tất cả trạng thái" },
                { value: "available", label: "Còn món" },
                { value: "sold_out", label: "Đã hết" },
              ]}
            />
          </div>
        </div>

        {foodsLoading ? (
          <LoadingState message="Đang tải menu hôm nay..." />
        ) : todayFoods.length === 0 ? (
          <EmptyState
            icon={Utensils}
            title="Không có món ăn phù hợp"
            description="Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc danh mục."
          />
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
      </div>
    </DashboardLayout>
  );
}
