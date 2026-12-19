"use client";

import { useMemo, useState } from "react";
import { Building2, MapPin } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { CompanySelectDialog } from "@/components/saas/CompanySelectDialog";
import { FilterDropdown, SearchInput } from "@/components/saas/Controls";
import {
  FoodPreparationStatus,
  PaymentStatus,
} from "@/components/saas/StatusComponents";
import { Button } from "@/components/ui/button";
import { useSaas } from "@/lib/saas-store";

export default function SellerDispatchPage() {
  const { orders, locations, today, toggleOrderPrepared } = useSaas();
  const [search, setSearch] = useState("");
  const [floorFilter, setFloorFilter] = useState("all");
  const [selectedLocationId, setSelectedLocationId] = useState(null);
  const [companyModalOpen, setCompanyModalOpen] = useState(true);

  const selectedLocation = useMemo(
    () => locations.find((l) => l.id === selectedLocationId) || null,
    [locations, selectedLocationId]
  );

  const allTodayOrders = useMemo(
    () => orders.filter((o) => o.orderDate === today),
    [orders, today]
  );

  const todayOrders = useMemo(() => {
    if (!selectedLocationId || selectedLocationId === "all") return allTodayOrders;
    return allTodayOrders.filter((o) => o.addressId === selectedLocationId);
  }, [allTodayOrders, selectedLocationId]);

  const floors = useMemo(() => {
    if (selectedLocation?.floors?.length) return selectedLocation.floors;
    const fromLocations = locations.flatMap((l) => l.floors || []);
    const fromOrders = todayOrders.map((o) => o.floor).filter(Boolean);
    const merged = Array.from(new Set([...fromLocations, ...fromOrders]));
    return merged.length > 0
      ? merged
      : ["Lầu 2", "Lầu 3", "Lầu 4", "Lầu 5", "Lầu 6", "Lầu 7"];
  }, [selectedLocation, locations, todayOrders]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return todayOrders.filter((o) => {
      const matchFloor = floorFilter === "all" || o.floor === floorFilter;
      const matchSearch =
        !term ||
        o.customerName.toLowerCase().includes(term) ||
        (o.recipientName && o.recipientName.toLowerCase().includes(term)) ||
        o.foodName.toLowerCase().includes(term);
      return matchFloor && matchSearch;
    });
  }, [todayOrders, floorFilter, search]);

  return (
    <DashboardLayout
      role="seller"
      title="Điều phối món theo tầng"
      subtitle={
        selectedLocation
          ? `Đang xem: ${selectedLocation.name}`
          : "Phân loại phần ăn theo từng lầu để giao cơm nhanh và chính xác"
      }
      actions={
        <Button
          variant="outline"
          size="sm"
          onClick={() => setCompanyModalOpen(true)}
        >
          <Building2 className="size-4 text-emerald-600" />
          {selectedLocation ? selectedLocation.name : "Đổi công ty"}
        </Button>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Tìm khách hàng hoặc món ăn..."
            className="w-full sm:max-w-xs"
          />
          <FilterDropdown
            label="Lọc theo tầng"
            value={floorFilter}
            onChange={setFloorFilter}
            options={[
              { value: "all", label: "Tất cả các tầng" },
              ...floors.map((f) => ({ value: f, label: f })),
            ]}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {floors
            .filter((f) => floorFilter === "all" || f === floorFilter)
            .map((floor) => {
              const groupOrders = filtered.filter((o) => o.floor === floor);
              return (
                <div
                  key={floor}
                  className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-2xs"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-900">
                      <MapPin className="size-4 text-emerald-600" />
                      {floor}
                    </span>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                      {groupOrders.length} phần
                    </span>
                  </div>
                  <div className="flex-1 divide-y divide-slate-100 p-3">
                    {groupOrders.length === 0 ? (
                      <p className="py-6 text-center text-xs text-slate-400">
                        Chưa có đơn hàng ở {floor}.
                      </p>
                    ) : (
                      groupOrders.map((ord) => (
                        <div key={ord.id} className="py-2.5 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-semibold text-slate-900">
                                {ord.recipientName || ord.customerName}
                              </p>
                              {ord.recipientName &&
                                ord.recipientName !== ord.customerName && (
                                  <p className="text-[11px] text-slate-500">
                                    Người đặt: {ord.customerName}
                                  </p>
                                )}
                              <p className="text-xs text-slate-600">
                                {ord.quantity}x {ord.foodName}
                              </p>
                            </div>
                            <span className="font-mono text-[11px] text-slate-400">
                              {ord.orderTime}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <FoodPreparationStatus
                              isPrepared={ord.isPrepared}
                              interactive={ord.status !== "cancelled"}
                              onToggle={() => toggleOrderPrepared(ord.id)}
                            />
                            <PaymentStatus isPaid={ord.isPaid} compact />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      <CompanySelectDialog
        open={companyModalOpen}
        onOpenChange={setCompanyModalOpen}
        locations={locations}
        todayOrders={allTodayOrders}
        selectedLocationId={selectedLocationId}
        onSelect={(locId) => {
          setSelectedLocationId(locId);
          setFloorFilter("all");
          setCompanyModalOpen(false);
        }}
      />
    </DashboardLayout>
  );
}
