"use client";

import { useMemo, useState } from "react";
import { Check, Eye } from "lucide-react";
import {
  ConfirmModal,
  FilterDropdown,
  SearchInput,
} from "@/components/saas/Controls";
import {
  FoodPreparationStatus,
  PaymentStatus,
} from "@/components/saas/StatusComponents";
import { OrderDetailDrawer } from "@/components/saas/OrderDetailDrawer";
import { EmptyState } from "@/components/saas/States";
import { useToast } from "@/components/saas/ToastProvider";
import { Button } from "@/components/ui/button";
import { ORDER_STATUS_CONFIG, useSaas } from "@/lib/saas-store";
import { formatVND } from "@/lib/api";

export function SellerOrdersTable({
  ordersList,
  initialStatusFilter = "all",
  title,
}) {
  const { toast } = useToast();
  const { toggleOrderPrepared, toggleOrderPaid, updateOrderStatus } = useSaas();

  const [search, setSearch] = useState("");
  const [floorFilter, setFloorFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState(initialStatusFilter);
  const [foodFilter, setFoodFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("desc"); // "desc" | "asc"

  const [drawerOrderId, setDrawerOrderId] = useState(null);
  const [pendingStatusChange, setPendingStatusChange] = useState(null);

  const floors = useMemo(
    () => Array.from(new Set(ordersList.map((o) => o.floor).filter(Boolean))),
    [ordersList]
  );

  const dishNames = useMemo(
    () =>
      Array.from(new Set(ordersList.map((o) => o.foodName).filter(Boolean))),
    [ordersList]
  );

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const list = ordersList.filter((o) => {
      const matchSearch =
        !term ||
        o.customerName.toLowerCase().includes(term) ||
        o.recipientName.toLowerCase().includes(term) ||
        o.id.toLowerCase().includes(term);
      const matchFloor = floorFilter === "all" || o.floor === floorFilter;
      const matchStatus =
        statusFilter === "all" ||
        (statusFilter === "processing_group"
          ? ["accepted", "preparing", "ready", "delivering"].includes(o.status)
          : o.status === statusFilter);
      const matchFood = foodFilter === "all" || o.foodName === foodFilter;
      return matchSearch && matchFloor && matchStatus && matchFood;
    });

    return [...list].sort((a, b) => {
      const timeA = `${a.orderDate} ${a.orderTime}`;
      const timeB = `${b.orderDate} ${b.orderTime}`;
      return sortOrder === "desc"
        ? timeB.localeCompare(timeA)
        : timeA.localeCompare(timeB);
    });
  }, [ordersList, search, floorFilter, statusFilter, foodFilter, sortOrder]);

  const activeDrawerOrder = useMemo(
    () => ordersList.find((o) => o.id === drawerOrderId) || null,
    [ordersList, drawerOrderId]
  );

  const handleStatusSelect = (order, nextStatus) => {
    if (nextStatus === order.status) return;
    if (["cancelled", "completed"].includes(nextStatus)) {
      setPendingStatusChange({ order, nextStatus });
      return;
    }
    updateOrderStatus(order.id, nextStatus);
    toast({
      type: "success",
      title: `Đã cập nhật ${order.id}`,
      description: `Trạng thái mới: ${ORDER_STATUS_CONFIG[nextStatus]?.label}`,
    });
  };

  const confirmStatusChange = () => {
    if (!pendingStatusChange) return;
    const { order, nextStatus } = pendingStatusChange;
    updateOrderStatus(order.id, nextStatus);
    toast({
      type: nextStatus === "cancelled" ? "warning" : "success",
      title: `Đã cập nhật ${order.id}`,
      description: `Trạng thái: ${ORDER_STATUS_CONFIG[nextStatus]?.label}`,
    });
    setPendingStatusChange(null);
  };

  return (
    <div className="space-y-4">
      {title && (
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Tìm theo tên khách hàng hoặc mã đơn..."
          className="w-full lg:max-w-xs"
        />

        <div className="flex flex-wrap items-center gap-2">
          <FilterDropdown
            label="Lọc theo tầng"
            value={floorFilter}
            onChange={setFloorFilter}
            options={[
              { value: "all", label: "Tất cả tầng" },
              ...floors.map((f) => ({ value: f, label: f })),
            ]}
          />
          <FilterDropdown
            label="Lọc theo món"
            value={foodFilter}
            onChange={setFoodFilter}
            options={[
              { value: "all", label: "Tất cả món ăn" },
              ...dishNames.map((d) => ({ value: d, label: d })),
            ]}
          />
          <FilterDropdown
            label="Lọc theo trạng thái"
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { value: "all", label: "Tất cả trạng thái" },
              { value: "placed", label: "Mới nhận" },
              { value: "processing_group", label: "Đang xử lý" },
              ...Object.entries(ORDER_STATUS_CONFIG).map(([k, v]) => ({
                value: k,
                label: v.label,
              })),
            ]}
          />
          <FilterDropdown
            label="Sắp xếp"
            value={sortOrder}
            onChange={setSortOrder}
            options={[
              { value: "desc", label: "Mới nhất trước" },
              { value: "asc", label: "Cũ nhất trước" },
            ]}
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Không có đơn hàng nào"
          description="Không tìm thấy đơn hàng phù hợp với bộ lọc hiện tại."
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-3 py-3">STT</th>
                  <th className="px-3 py-3">Khách hàng</th>
                  <th className="px-3 py-3">Món ăn</th>
                  <th className="px-3 py-3">Thời gian đặt</th>
                  <th className="px-3 py-3">Vị trí</th>
                  <th className="px-3 py-3">Đã làm món</th>
                  <th className="px-3 py-3">Thanh toán</th>
                  <th className="px-3 py-3">Trạng thái</th>
                  <th className="px-3 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((order, idx) => {
                  const isNew = order.status === "placed";
                  return (
                    <tr
                      key={order.id}
                      className={`transition-colors hover:bg-slate-50 ${
                        isNew ? "bg-amber-50/40" : ""
                      }`}
                    >
                      <td className="px-3 py-3 font-mono text-xs text-slate-500">
                        {idx + 1}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">
                            {order.recipientName || order.customerName}
                          </span>
                          {isNew && (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                              MỚI
                            </span>
                          )}
                        </div>
                        {order.recipientName &&
                          order.recipientName !== order.customerName && (
                            <p className="text-[11px] text-slate-500">
                              Người đặt: {order.customerName}
                            </p>
                          )}
                        <p className="font-mono text-[11px] text-slate-400">
                          {order.id}
                        </p>
                      </td>
                      <td className="px-3 py-3">
                        <p className="font-medium text-slate-900">
                          {order.quantity}x {order.foodName}
                        </p>
                        <p className="text-xs font-semibold text-emerald-700">
                          {formatVND(order.totalPrice)}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono text-xs text-slate-600">
                        <div>{order.orderTime}</div>
                        <div className="text-[11px] text-slate-400">
                          {order.orderDate}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-medium text-slate-700">
                        {order.floor}
                      </td>
                      <td className="px-3 py-3">
                        <FoodPreparationStatus
                          isPrepared={order.isPrepared}
                          interactive={order.status !== "cancelled"}
                          onToggle={() => {
                            if (order.status === "cancelled") return;
                            toggleOrderPrepared(order.id);
                            toast({
                              type: "success",
                              title: order.isPrepared
                                ? `Đã bỏ đánh dấu làm món (${order.id})`
                                : `Đã xác nhận làm xong món (${order.id})`,
                            });
                          }}
                        />
                      </td>
                      <td
                        className={`px-3 py-3 transition-colors ${
                          order.isPaid ? "bg-emerald-50/80" : "bg-slate-50/50"
                        }`}
                      >
                        <button
                          type="button"
                          disabled={order.status === "cancelled"}
                          onClick={() => {
                            if (order.status === "cancelled") return;
                            toggleOrderPaid(order.id);
                            toast({
                              type: "success",
                              title: order.isPaid
                                ? `Đánh dấu chưa thanh toán (${order.id})`
                                : `Đã xác nhận thanh toán (${order.id})`,
                            });
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                            order.status === "cancelled"
                              ? "border-slate-200 bg-slate-100 text-slate-400 opacity-60 cursor-not-allowed"
                              : order.isPaid
                                ? "border-emerald-300 bg-emerald-100 text-emerald-800 cursor-pointer"
                                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 cursor-pointer"
                          }`}
                        >
                          {order.isPaid && (
                            <Check className="size-3.5 text-emerald-700" />
                          )}
                          <span>
                            {order.isPaid ? "Đã thanh toán" : "Chưa thanh toán"}
                          </span>
                        </button>
                      </td>
                      <td className="px-3 py-3">
                        <select
                          aria-label={`Trạng thái đơn ${order.id}`}
                          value={order.status}
                          onChange={(e) =>
                            handleStatusSelect(order, e.target.value)
                          }
                          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-xs font-medium text-slate-800 outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30"
                        >
                          {Object.entries(ORDER_STATUS_CONFIG).map(
                            ([key, cfg]) => (
                              <option key={key} value={key}>
                                {cfg.label}
                              </option>
                            )
                          )}
                        </select>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDrawerOrderId(order.id)}
                        >
                          <Eye className="size-3.5" />
                          Chi tiết
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
            <span>
              Tổng cộng: <strong>{filtered.length}</strong> đơn hàng
            </span>
            <span>
              Đã làm món:{" "}
              <strong className="text-emerald-700">
                {filtered.filter((o) => o.isPrepared).length}
              </strong>{" "}
              • Đã thanh toán:{" "}
              <strong className="text-emerald-700">
                {filtered.filter((o) => o.isPaid).length}
              </strong>
            </span>
          </div>
        </div>
      )}

      <OrderDetailDrawer
        order={activeDrawerOrder}
        open={Boolean(activeDrawerOrder)}
        onClose={() => setDrawerOrderId(null)}
        canManage
        onTogglePrepared={toggleOrderPrepared}
        onTogglePaid={toggleOrderPaid}
        onChangeStatus={handleStatusSelect}
      />

      <ConfirmModal
        open={Boolean(pendingStatusChange)}
        onOpenChange={(open) => !open && setPendingStatusChange(null)}
        title="Xác nhận thay đổi trạng thái"
        description={`Bạn có chắc muốn chuyển đơn ${pendingStatusChange?.order?.id} sang trạng thái "${
          ORDER_STATUS_CONFIG[pendingStatusChange?.nextStatus]?.label
        }"?`}
        variant={
          pendingStatusChange?.nextStatus === "cancelled"
            ? "destructive"
            : "default"
        }
        onConfirm={confirmStatusChange}
      />
    </div>
  );
}
