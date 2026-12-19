"use client";

import { useMemo } from "react";
import { Check, Flame, Gift, Ticket } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/saas/ToastProvider";
import { calculateWeekdayStreak, useSaas } from "@/lib/saas-store";
import { formatVND } from "@/lib/api";

export function StreakVoucherModal({ open, onOpenChange }) {
  const { toast } = useToast();
  const {
    orders,
    currentUser,
    vouchers,
    redeemedVouchers,
    redeemVoucher,
  } = useSaas();

  const totalRedeemedTicks = useMemo(
    () => redeemedVouchers.reduce((s, r) => s + (r.ticksUsed || 10), 0),
    [redeemedVouchers]
  );

  const streakInfo = useMemo(
    () => calculateWeekdayStreak(orders, currentUser.name, totalRedeemedTicks),
    [orders, currentUser.name, totalRedeemedTicks]
  );

  const activeVouchers = useMemo(
    () => vouchers.filter((v) => v.active),
    [vouchers]
  );

  const progressTicks = Math.min(10, streakInfo.availableTicks);

  const handleRedeem = async (voucher) => {
    const required = voucher.requiredTicks || 10;
    if (streakInfo.availableTicks < required) return;
    await redeemVoucher(voucher);
    toast({
      type: "success",
      title: `Đổi voucher thành công: ${voucher.code}`,
      description: voucher.title,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onClose={() => onOpenChange(false)}
        className="max-w-xl max-h-[88vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Flame className="size-5 text-primary" />
            Tích lũy đặt cơm liên tiếp (Thứ 2 – Thứ 6)
          </DialogTitle>
          <DialogDescription>
            Quán nghỉ Thứ 7 &amp; Chủ nhật. Mỗi ngày Thứ 2–Thứ 6 đặt cơm và{" "}
            <strong>thanh toán thành công</strong> liên tiếp được tính 1 tích.
            Đủ <strong>10 tích</strong> để đổi Voucher ưu đãi!
          </DialogDescription>
        </DialogHeader>

        <div className="mt-4 space-y-5">
          {/* 10-slot Progress Tracker */}
          <div className="rounded-xl border border-border bg-secondary/40 p-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold">
                Chuỗi hiện tại:{" "}
                <strong className="text-primary">
                  {streakInfo.availableTicks}/10 tích
                </strong>
              </span>
              <span className="text-xs text-muted-foreground">
                Tổng chuỗi liên tiếp: {streakInfo.currentStreak} ngày
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {Array.from({ length: 10 }, (_, idx) => {
                const filled = idx < progressTicks;
                const weekdayLabels = ["T2", "T3", "T4", "T5", "T6"];
                const dayLabel = weekdayLabels[idx % 5];
                return (
                  <div
                    key={idx}
                    className={`flex flex-col items-center justify-center rounded-lg border py-2 text-xs font-semibold transition-colors ${
                      filled
                        ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                        : "border-border bg-card text-muted-foreground"
                    }`}
                  >
                    <span className="text-[10px] opacity-75">{dayLabel}</span>
                    <div className="mt-1 flex size-5 items-center justify-center rounded-full">
                      {filled ? (
                        <Check className="size-4 text-emerald-600" />
                      ) : (
                        <span>{idx + 1}</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Available Vouchers */}
          <div className="space-y-2.5">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold">
              <Gift className="size-4 text-primary" />
              Voucher có thể đổi (do Admin thiết lập)
            </h3>

            {activeVouchers.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                Hiện chưa có voucher nào được Admin kích hoạt.
              </p>
            ) : (
              <div className="space-y-2.5">
                {activeVouchers.map((v) => {
                  const required = v.requiredTicks || 10;
                  const canRedeem = streakInfo.availableTicks >= required;
                  return (
                    <div
                      key={v.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3.5"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded bg-primary/10 px-2 py-0.5 font-mono text-xs font-bold text-primary">
                            <Ticket className="size-3" />
                            {v.code}
                          </span>
                          <span className="text-xs font-semibold text-emerald-700">
                            Trị giá {formatVND(v.discountAmount)}
                          </span>
                        </div>
                        <p className="text-sm font-semibold">{v.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {v.description}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        disabled={!canRedeem}
                        onClick={() => handleRedeem(v)}
                      >
                        {canRedeem
                          ? "Đổi ngay"
                          : `Cần ${required} tích`}
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Redeemed History */}
          {redeemedVouchers.length > 0 && (
            <div className="space-y-2 border-t border-border pt-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Voucher đã đổi ({redeemedVouchers.length})
              </h4>
              <div className="space-y-1.5">
                {redeemedVouchers.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-lg bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900"
                  >
                    <span>
                      <strong>{r.code}</strong> — {r.title}
                    </span>
                    <span className="text-emerald-700">{r.redeemedAt}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
