"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  createDeliveryProfileApi,
  createFood,
  createLocationApi,
  createOrderApi,
  createVoucherApi,
  deleteDeliveryProfileApi,
  deleteFood,
  deleteLocationApi,
  deleteVoucherApi,
  fetchDailyMenus,
  fetchDeliveryProfiles,
  fetchFoods,
  fetchLocations,
  fetchMeApi,
  fetchNotifications,
  fetchOrders,
  fetchRedeemedVouchers,
  fetchSettings,
  fetchVouchers,
  getAuthToken,
  googleLoginApi,
  loginApi,
  markAllNotificationsReadApi,
  markNotificationReadApi,
  redeemVoucherApi,
  registerApi,
  setAuthToken,
  toggleFoodAvailabilityApi,
  toggleOrderPaidApi,
  toggleOrderPreparedApi,
  toggleVoucherApi,
  updateDeliveryProfileApi,
  updateFood,
  updateLocationApi,
  updateOrderStatusApi,
  cancelOrderApi,
  updateSettingsApi,
  updateVoucherApi,
  upsertDailyMenuApi,
} from "@/lib/api";

const SaasContext = createContext(null);

export const ORDER_STATUS_CONFIG = {
  placed: { label: "Đã đặt hàng", color: "orange" },
  accepted: { label: "Đã tiếp nhận", color: "orange" },
  preparing: { label: "Đang chuẩn bị", color: "orange" },
  ready: { label: "Đã lên món", color: "green" },
  delivering: { label: "Đang giao / chờ nhận", color: "orange" },
  delivered: { label: "Đã giao", color: "green" },
  completed: { label: "Đã hoàn thành", color: "green" },
  cancelled: { label: "Đã hủy", color: "red" },
};

export const MENU_STATUS_CONFIG = {
  not_updated: {
    label: "Menu hôm nay chưa được cập nhật",
    tone: "orange",
    description: "Chờ Admin cập nhật thực đơn trong khung giờ 09:00 - 10:00.",
  },
  pending: {
    label: "Đang chờ Admin cập nhật menu",
    tone: "orange",
    description: "Menu ngày cũ đã được dọn lúc 06:00 sáng.",
  },
  updated: {
    label: "Menu đã được cập nhật",
    tone: "green",
    description: "Thực đơn hôm nay đã sẵn sàng để đặt món.",
  },
  expired: {
    label: "Menu đã hết hạn",
    tone: "red",
    description: "Menu của ngày đã qua, chỉ dùng để đối chiếu.",
  },
};

export const QUICK_NOTE_CHIPS = [
  "Ít cơm",
  "Không cơm",
  "Nhiều rau",
  "Không lấy một loại rau",
  "Cắt sẵn",
  "Không lấy canh",
];

export const FOOD_ADDONS = [
  { id: "extra-rice", label: "Thêm cơm", price: 5000 },
  { id: "fried-egg", label: "Trứng ốp la", price: 8000 },
  { id: "extra-soup", label: "Canh thêm", price: 5000 },
  { id: "extra-meat", label: "Thêm thịt", price: 15000 },
];

export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isWeekday(dateStr) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const day = new Date(y, m - 1, d).getDay(); // 0 = Sun, 6 = Sat
  return day >= 1 && day <= 5;
}

export function calculateWeekdayStreak(orders, customerName, redeemedTicks = 0) {
  const paidWeekdayDates = Array.from(
    new Set(
      orders
        .filter(
          (o) =>
            o.customerName === customerName &&
            o.isPaid &&
            o.status !== "cancelled" &&
            isWeekday(o.orderDate)
        )
        .map((o) => o.orderDate)
    )
  ).sort();

  if (paidWeekdayDates.length === 0) {
    return {
      totalPaidWeekdays: 0,
      currentStreak: 0,
      availableTicks: 0,
      paidDates: [],
    };
  }

  let streak = 1;
  for (let i = paidWeekdayDates.length - 1; i > 0; i--) {
    const [y1, m1, d1] = paidWeekdayDates[i - 1].split("-").map(Number);
    const [y2, m2, d2] = paidWeekdayDates[i].split("-").map(Number);
    const prev = new Date(y1, m1 - 1, d1);
    const curr = new Date(y2, m2 - 1, d2);

    const expectedNext = new Date(prev);
    do {
      expectedNext.setDate(expectedNext.getDate() + 1);
    } while (expectedNext.getDay() === 0 || expectedNext.getDay() === 6);

    if (
      expectedNext.getFullYear() === curr.getFullYear() &&
      expectedNext.getMonth() === curr.getMonth() &&
      expectedNext.getDate() === curr.getDate()
    ) {
      streak += 1;
    } else {
      break;
    }
  }

  const availableTicks = Math.max(0, streak - redeemedTicks);
  return {
    totalPaidWeekdays: paidWeekdayDates.length,
    currentStreak: streak,
    availableTicks,
    paidDates: paidWeekdayDates,
  };
}

export function SaasProvider({ children }) {
  const [today, setToday] = useState("");

  const [foods, setFoods] = useState([]);
  const [foodsLoading, setFoodsLoading] = useState(true);
  const [backendConnected, setBackendConnected] = useState(false);

  const [vouchers, setVouchers] = useState([]);
  const [redeemedVouchers, setRedeemedVouchers] = useState([]);
  const [locations, setLocations] = useState([]);
  const [deliveryProfiles, setDeliveryProfiles] = useState([]);
  const [orders, setOrders] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [dailyMenus, setDailyMenus] = useState({});
  const [settings, setSettings] = useState({
    brandName: "Phở Huyền Enterprise",
    cutoffTime: "10:45",
    menuCleanupTime: "06:00",
  });

  const [authUser, setAuthUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState("login");

  useEffect(() => {
    setToday(getTodayISO());
    const token = getAuthToken();
    if (!token) {
      setAuthLoading(false);
      return;
    }
    fetchMeApi()
      .then((me) => setAuthUser(me))
      .catch(() => {
        setAuthToken(null);
        setAuthUser(null);
      })
      .finally(() => setAuthLoading(false));
  }, []);

  const openAuthModal = useCallback((mode = "login") => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const login = useCallback(async ({ identifier, password }) => {
    const data = await loginApi({ identifier, password });
    setAuthToken(data.token);
    setAuthUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(async ({ fullName, email, password }) => {
    const data = await registerApi({ fullName, email, password });
    setAuthToken(data.token);
    setAuthUser(data.user);
    return data.user;
  }, []);

  const loginWithGoogle = useCallback(async (idToken) => {
    const data = await googleLoginApi(idToken);
    setAuthToken(data.token);
    setAuthUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    setAuthToken(null);
    setAuthUser(null);
  }, []);

  const userRole = useMemo(() => {
    const r = authUser?.role?.toLowerCase();
    if (r === "admin") return "admin";
    if (r === "seller") return "seller";
    return "customer";
  }, [authUser]);

  const currentUser = useMemo(
    () => ({
      id: authUser?.id || null,
      name:
        authUser?.displayName ||
        authUser?.username ||
        authUser?.email ||
        "Khách hàng",
      username: authUser?.username || "",
      email: authUser?.email || "",
      avatarUrl: authUser?.avatarUrl || "",
      permissions: authUser?.permissions || [],
      department:
        userRole === "admin"
          ? "Quản trị hệ thống"
          : userRole === "seller"
            ? "Bếp / Bán hàng"
            : "Nhân viên",
      role: userRole,
      isSignedIn: Boolean(authUser),
    }),
    [authUser, userRole]
  );

  const unlockAdmin = useCallback(
    async (username, password) => {
      const loggedIn = await login({ identifier: username, password });
      return loggedIn?.role?.toLowerCase() === "admin";
    },
    [login]
  );

  const lockAdmin = useCallback(() => {
    logout();
  }, [logout]);

  const refreshFoods = useCallback(async () => {
    setFoodsLoading(true);
    try {
      const apiFoods = await fetchFoods();
      setFoods(Array.isArray(apiFoods) ? apiFoods : []);
      setBackendConnected(true);
    } catch {
      setBackendConnected(false);
      setFoods([]);
    } finally {
      setFoodsLoading(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    await refreshFoods();
    const results = await Promise.allSettled([
      fetchLocations(),
      fetchDeliveryProfiles(),
      fetchOrders(),
      fetchDailyMenus(),
      fetchNotifications(),
      fetchVouchers(),
      fetchRedeemedVouchers(),
      fetchSettings(),
    ]);

    if (results[0].status === "fulfilled" && Array.isArray(results[0].value)) {
      setLocations(results[0].value);
    }
    if (results[1].status === "fulfilled" && Array.isArray(results[1].value)) {
      setDeliveryProfiles(results[1].value);
    }
    if (results[2].status === "fulfilled" && Array.isArray(results[2].value)) {
      setOrders(results[2].value);
    }
    if (results[3].status === "fulfilled" && results[3].value) {
      setDailyMenus(results[3].value);
    }
    if (results[4].status === "fulfilled" && Array.isArray(results[4].value)) {
      setNotifications(results[4].value);
    }
    if (results[5].status === "fulfilled" && Array.isArray(results[5].value)) {
      setVouchers(results[5].value);
    }
    if (results[6].status === "fulfilled" && Array.isArray(results[6].value)) {
      setRedeemedVouchers(results[6].value);
    }
    if (results[7].status === "fulfilled" && results[7].value) {
      setSettings(results[7].value);
    }
  }, [refreshFoods]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // Foods
  const addFoodItem = useCallback(async (payload) => {
    const created = await createFood({
      name: payload.name,
      price: payload.price,
      category: payload.category,
      description: payload.description || null,
      isAvailable: payload.isAvailable ?? true,
      imageUrl: payload.imageUrl || null,
    });
    setFoods((prev) => [created, ...prev]);
    return created;
  }, []);

  const editFoodItem = useCallback(async (id, payload) => {
    const updated = await updateFood(id, {
      name: payload.name,
      price: payload.price,
      category: payload.category,
      description: payload.description || null,
      isAvailable: payload.isAvailable ?? true,
      imageUrl: payload.imageUrl || null,
    });
    setFoods((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    return updated;
  }, []);

  const removeFoodItem = useCallback(async (id) => {
    await deleteFood(id);
    setFoods((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toggleFoodAvailability = useCallback(async (id) => {
    const updated = await toggleFoodAvailabilityApi(id);
    setFoods((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    return updated;
  }, []);

  // Locations
  const addLocation = useCallback(async (payload) => {
    const created = await createLocationApi(payload);
    setLocations((prev) => [...prev, created]);
    return created;
  }, []);

  const updateLocation = useCallback(async (id, payload) => {
    const updated = await updateLocationApi(id, payload);
    setLocations((prev) =>
      prev.map((l) => (l.id === updated.id ? updated : l))
    );
    return updated;
  }, []);

  const deleteLocation = useCallback(async (id) => {
    await deleteLocationApi(id);
    setLocations((prev) => prev.filter((l) => l.id !== id));
  }, []);

  // Delivery Profiles
  const addDeliveryProfile = useCallback(async (payload) => {
    const created = await createDeliveryProfileApi(payload);
    setDeliveryProfiles((prev) => {
      const base = created.isDefault
        ? prev.map((p) => ({ ...p, isDefault: false }))
        : prev;
      return [...base, created];
    });
    return created;
  }, []);

  const updateDeliveryProfile = useCallback(async (id, payload) => {
    const updated = await updateDeliveryProfileApi(id, payload);
    setDeliveryProfiles((prev) =>
      prev.map((p) => {
        if (p.id === updated.id) return updated;
        return updated.isDefault ? { ...p, isDefault: false } : p;
      })
    );
    return updated;
  }, []);

  const deleteDeliveryProfile = useCallback(async (id) => {
    await deleteDeliveryProfileApi(id);
    setDeliveryProfiles((prev) => prev.filter((p) => p.id !== id));
  }, []);

  // Daily Menus
  const saveDailyMenu = useCallback(async (date, payload) => {
    const saved = await upsertDailyMenuApi(date, payload);
    setDailyMenus((prev) => ({
      ...prev,
      [date]: saved,
    }));
    const latestNotifications = await fetchNotifications().catch(() => null);
    if (Array.isArray(latestNotifications)) {
      setNotifications(latestNotifications);
    }
    return saved;
  }, []);

  // Orders
  const placeOrder = useCallback(
    async ({
      food,
      quantity,
      addons,
      notes,
      recipientName,
      customerName,
      addressId,
      floor,
      orderDate,
    }) => {
      const loc = locations.find((l) => l.id === addressId);
      const created = await createOrderApi({
        customerName: customerName?.trim() || currentUser.name,
        recipientName: recipientName.trim(),
        addressId: addressId || "",
        addressName: loc?.name || "",
        floor: floor || "",
        foodId: food.id,
        foodName: food.name,
        unitPrice: Number(food.price),
        quantity,
        addons,
        notes,
        orderDate: orderDate || getTodayISO(),
      });
      setOrders((prev) => [created, ...prev]);
      const latestNotifications = await fetchNotifications().catch(() => null);
      if (Array.isArray(latestNotifications)) {
        setNotifications(latestNotifications);
      }
      return created;
    },
    [currentUser.name, locations]
  );

  const toggleOrderPrepared = useCallback(async (orderId) => {
    const updated = await toggleOrderPreparedApi(orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === updated.id ? updated : o))
    );
    return updated;
  }, []);

  const toggleOrderPaid = useCallback(async (orderId) => {
    const updated = await toggleOrderPaidApi(orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === updated.id ? updated : o))
    );
    return updated;
  }, []);

  const updateOrderStatus = useCallback(async (orderId, nextStatus) => {
    const updated = await updateOrderStatusApi(orderId, nextStatus);
    setOrders((prev) =>
      prev.map((o) => (o.id === updated.id ? updated : o))
    );
    const latestNotifications = await fetchNotifications().catch(() => null);
    if (Array.isArray(latestNotifications)) {
      setNotifications(latestNotifications);
    }
    return updated;
  }, []);

  const cancelOrder = useCallback(async (orderId) => {
    const updated = await cancelOrderApi(orderId);
    setOrders((prev) =>
      prev.map((o) => (o.id === updated.id ? updated : o))
    );
    const latestNotifications = await fetchNotifications().catch(() => null);
    if (Array.isArray(latestNotifications)) {
      setNotifications(latestNotifications);
    }
    return updated;
  }, []);

  // Notifications
  const markNotificationRead = useCallback(async (id) => {
    await markNotificationReadApi(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(async (role) => {
    await markAllNotificationsReadApi(role);
    setNotifications((prev) =>
      prev.map((n) => (!role || n.role === role ? { ...n, read: true } : n))
    );
  }, []);

  // Vouchers
  const addVoucher = useCallback(async (payload) => {
    const created = await createVoucherApi(payload);
    setVouchers((prev) => [created, ...prev]);
    return created;
  }, []);

  const updateVoucher = useCallback(async (id, payload) => {
    const updated = await updateVoucherApi(id, payload);
    setVouchers((prev) =>
      prev.map((v) => (v.id === updated.id ? updated : v))
    );
    return updated;
  }, []);

  const toggleVoucherActive = useCallback(async (id) => {
    const updated = await toggleVoucherApi(id);
    setVouchers((prev) =>
      prev.map((v) => (v.id === updated.id ? updated : v))
    );
    return updated;
  }, []);

  const deleteVoucher = useCallback(async (id) => {
    await deleteVoucherApi(id);
    setVouchers((prev) => prev.filter((v) => v.id !== id));
  }, []);

  const redeemVoucher = useCallback(
    async (voucher) => {
      const redeemed = await redeemVoucherApi(voucher.id, currentUser.name);
      setRedeemedVouchers((prev) => [redeemed, ...prev]);
      return redeemed;
    },
    [currentUser.name]
  );

  // Settings
  const updateSettings = useCallback(async (payload) => {
    const updated = await updateSettingsApi(payload);
    setSettings(updated);
    return updated;
  }, []);

  const defaultDeliveryProfile = useMemo(() => {
    return (
      deliveryProfiles.find((p) => p.isDefault) || deliveryProfiles[0] || null
    );
  }, [deliveryProfiles]);

  const value = useMemo(
    () => ({
      today,
      currentUser,
      userRole,
      authLoading,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      login,
      register,
      loginWithGoogle,
      logout,
      unlockAdmin,
      lockAdmin,
      foods,
      foodsLoading,
      backendConnected,
      refreshFoods,
      refreshAll,
      addFoodItem,
      editFoodItem,
      removeFoodItem,
      toggleFoodAvailability,
      locations,
      addLocation,
      updateLocation,
      deleteLocation,
      deliveryProfiles,
      defaultDeliveryProfile,
      addDeliveryProfile,
      updateDeliveryProfile,
      deleteDeliveryProfile,
      orders,
      placeOrder,
      toggleOrderPrepared,
      toggleOrderPaid,
      updateOrderStatus,
      cancelOrder,
      dailyMenus,
      saveDailyMenu,
      notifications,
      markNotificationRead,
      markAllNotificationsRead,
      vouchers,
      addVoucher,
      updateVoucher,
      toggleVoucherActive,
      deleteVoucher,
      redeemedVouchers,
      redeemVoucher,
      settings,
      updateSettings,
    }),
    [
      today,
      currentUser,
      userRole,
      authLoading,
      authModalOpen,
      authModalMode,
      openAuthModal,
      closeAuthModal,
      login,
      register,
      loginWithGoogle,
      logout,
      unlockAdmin,
      lockAdmin,
      foods,
      foodsLoading,
      backendConnected,
      refreshFoods,
      refreshAll,
      addFoodItem,
      editFoodItem,
      removeFoodItem,
      toggleFoodAvailability,
      locations,
      addLocation,
      updateLocation,
      deleteLocation,
      deliveryProfiles,
      defaultDeliveryProfile,
      addDeliveryProfile,
      updateDeliveryProfile,
      deleteDeliveryProfile,
      orders,
      placeOrder,
      toggleOrderPrepared,
      toggleOrderPaid,
      updateOrderStatus,
      cancelOrder,
      dailyMenus,
      saveDailyMenu,
      notifications,
      markNotificationRead,
      markAllNotificationsRead,
      vouchers,
      addVoucher,
      updateVoucher,
      toggleVoucherActive,
      deleteVoucher,
      redeemedVouchers,
      redeemVoucher,
      settings,
      updateSettings,
    ]
  );

  return <SaasContext.Provider value={value}>{children}</SaasContext.Provider>;
}

export function useSaas() {
  const ctx = useContext(SaasContext);
  if (!ctx) {
    throw new Error("useSaas must be used within SaasProvider");
  }
  return ctx;
}
