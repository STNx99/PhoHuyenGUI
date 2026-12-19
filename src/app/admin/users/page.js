"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, RefreshCw, ShieldCheck, Trash2, UserCog } from "lucide-react";
import { DashboardLayout } from "@/components/saas/DashboardLayout";
import { ConfirmModal, SearchInput } from "@/components/saas/Controls";
import { EmptyState } from "@/components/saas/States";
import { useToast } from "@/components/saas/ToastProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  createUserApi,
  deleteUserApi,
  fetchUsersApi,
  updateUserAccessApi,
} from "@/lib/api";
import { useSaas } from "@/lib/saas-store";

const ROLE_OPTIONS = [
  { value: "Customer", label: "Customer (Khách hàng)" },
  { value: "Seller", label: "Seller (Người bán / Bếp)" },
  { value: "Admin", label: "Admin (Quản trị viên)" },
];

const ALL_PERMISSIONS = [
  { key: "foods:read", label: "Xem món ăn" },
  { key: "foods:create", label: "Thêm món ăn" },
  { key: "foods:update", label: "Sửa món ăn" },
  { key: "foods:delete", label: "Xóa món ăn" },
  { key: "users:read", label: "Xem người dùng" },
  { key: "users:create", label: "Tạo người dùng" },
  { key: "users:update", label: "Sửa người dùng" },
  { key: "users:delete", label: "Xóa người dùng" },
  { key: "permissions:manage", label: "Phân quyền" },
];

const DEFAULT_PERMS_BY_ROLE = {
  Admin: ALL_PERMISSIONS.map((p) => p.key),
  Seller: ["foods:read", "foods:create", "foods:update"],
  Customer: ["foods:read"],
};

export default function AdminUsersPage() {
  const { toast } = useToast();
  const { currentUser, userRole } = useSaas();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState("Customer");

  const [accessTarget, setAccessTarget] = useState(null);
  const [editRole, setEditRole] = useState("Customer");
  const [editPermissions, setEditPermissions] = useState([]);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadUsers = useCallback(async () => {
    if (userRole !== "admin") {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const list = await fetchUsersApi();
      setUsers(Array.isArray(list) ? list : []);
    } catch (err) {
      toast({
        type: "error",
        title: "Không tải được danh sách người dùng",
        description: err?.message,
      });
    } finally {
      setLoading(false);
    }
  }, [userRole, toast]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return users.filter((u) => {
      if (!term) return true;
      return (
        (u.displayName || "").toLowerCase().includes(term) ||
        (u.email || "").toLowerCase().includes(term) ||
        (u.role || "").toLowerCase().includes(term)
      );
    });
  }, [users, search]);

  const openAccessDialog = (user) => {
    setAccessTarget(user);
    setEditRole(user.role || "Customer");
    setEditPermissions(
      Array.isArray(user.permissions) && user.permissions.length > 0
        ? user.permissions
        : DEFAULT_PERMS_BY_ROLE[user.role] || DEFAULT_PERMS_BY_ROLE.Customer
    );
  };

  const handleRoleChange = (nextRole) => {
    setEditRole(nextRole);
    setEditPermissions(DEFAULT_PERMS_BY_ROLE[nextRole] || []);
  };

  const togglePermission = (permKey) => {
    setEditPermissions((prev) =>
      prev.includes(permKey)
        ? prev.filter((p) => p !== permKey)
        : [...prev, permKey]
    );
  };

  const handleSaveAccess = async (e) => {
    e.preventDefault();
    if (!accessTarget) return;
    setSaving(true);
    try {
      const updated = await updateUserAccessApi(accessTarget.id, {
        role: editRole,
        permissions: editPermissions,
      });
      setUsers((prev) =>
        prev.map((u) => (u.id === updated.id ? updated : u))
      );
      toast({
        type: "success",
        title: "Đã cập nhật phân quyền",
        description: `${updated.displayName} → ${updated.role}`,
      });
      setAccessTarget(null);
    } catch (err) {
      toast({
        type: "error",
        title: "Không thể cập nhật phân quyền",
        description: err?.message,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const created = await createUserApi({
        displayName: newName.trim(),
        email: newEmail.trim(),
        password: newPassword,
        role: newRole,
      });
      setUsers((prev) => [created, ...prev]);
      toast({
        type: "success",
        title: "Đã tạo người dùng mới",
        description: `${created.displayName} (${created.role})`,
      });
      setCreateOpen(false);
      setNewName("");
      setNewEmail("");
      setNewPassword("");
      setNewRole("Customer");
    } catch (err) {
      toast({
        type: "error",
        title: "Không thể tạo người dùng",
        description: err?.message,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!deleteTarget) return;
    try {
      await deleteUserApi(deleteTarget.id);
      setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
      toast({ type: "info", title: "Đã xóa người dùng" });
    } catch (err) {
      toast({
        type: "error",
        title: "Không thể xóa người dùng",
        description: err?.message,
      });
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <DashboardLayout
      role="admin"
      title="Phân quyền người dùng"
      subtitle="Quản lý tài khoản đăng ký thường, Google và cấp quyền Admin / Seller / Customer"
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={loadUsers}>
            <RefreshCw className="size-4" />
            Làm mới
          </Button>
          <Button
            size="sm"
            className="bg-emerald-600 text-white hover:bg-emerald-700"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="size-4" />
            Thêm người dùng
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Tìm theo tên, email hoặc vai trò..."
          className="max-w-sm"
        />

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Đang tải danh sách người dùng...
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={ShieldCheck}
            title="Chưa có người dùng nào"
            description="Người dùng đăng ký hoặc đăng nhập Google sẽ hiển thị tại đây."
          />
        ) : (
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Người dùng</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Nguồn</th>
                    <th className="px-4 py-3">Vai trò</th>
                    <th className="px-4 py-3">Số quyền</th>
                    <th className="px-4 py-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((u) => {
                    const isSelf = u.id === currentUser.id;
                    return (
                      <tr key={u.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-slate-900">
                          <div className="flex items-center gap-2.5">
                            {u.avatarUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={u.avatarUrl}
                                alt={u.displayName}
                                className="size-7 rounded-full object-cover"
                              />
                            ) : (
                              <span className="flex size-7 items-center justify-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-700">
                                {(u.displayName || "U").charAt(0).toUpperCase()}
                              </span>
                            )}
                            <span>{u.displayName}</span>
                            {isSelf && (
                              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600">
                                Bạn
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-600">{u.email}</td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                            {u.hasGoogle ? "Google" : "Tài khoản thường"}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              u.role === "Admin"
                                ? "bg-emerald-100 text-emerald-800"
                                : u.role === "Seller"
                                  ? "bg-amber-100 text-amber-800"
                                  : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500">
                          {(u.permissions || []).length} quyền
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openAccessDialog(u)}
                            >
                              <UserCog className="size-3.5" />
                              Phân quyền
                            </Button>
                            {!isSelf && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-red-600 hover:bg-red-50 hover:text-red-700"
                                onClick={() => setDeleteTarget(u)}
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Access / Role Modal */}
      <Dialog
        open={Boolean(accessTarget)}
        onOpenChange={(open) => !open && setAccessTarget(null)}
      >
        <DialogContent onClose={() => setAccessTarget(null)} className="max-w-md">
          <DialogHeader>
            <DialogTitle>Phân quyền: {accessTarget?.displayName}</DialogTitle>
            <DialogDescription>{accessTarget?.email}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveAccess} className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <Label>Vai trò hệ thống</Label>
              <select
                value={editRole}
                onChange={(e) => handleRoleChange(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>Quyền chi tiết</Label>
              <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 p-3">
                {ALL_PERMISSIONS.map((perm) => (
                  <label
                    key={perm.key}
                    className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={editPermissions.includes(perm.key)}
                      onChange={() => togglePermission(perm.key)}
                      className="rounded border-slate-300"
                    />
                    <span>{perm.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAccessTarget(null)}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-emerald-600 text-white hover:bg-emerald-700"
              >
                Lưu phân quyền
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Create User Modal */}
      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent onClose={() => setCreateOpen(false)} className="max-w-md">
          <DialogHeader>
            <DialogTitle>Tạo tài khoản mới</DialogTitle>
            <DialogDescription>
              Admin có thể tạo nhanh tài khoản và gán vai trò ngay lập tức.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateUser} className="mt-4 space-y-3.5">
            <div className="space-y-1.5">
              <Label>Họ và tên</Label>
              <Input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Mật khẩu</Label>
              <Input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Vai trò</Label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCreateOpen(false)}
              >
                Hủy
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-emerald-600 text-white hover:bg-emerald-700"
              >
                Tạo tài khoản
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Xóa người dùng"
        description={`Bạn có chắc muốn xóa tài khoản ${deleteTarget?.displayName} (${deleteTarget?.email})?`}
        variant="destructive"
        confirmLabel="Xóa"
        onConfirm={handleDeleteUser}
      />
    </DashboardLayout>
  );
}
