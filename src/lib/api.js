const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:5273";

const AUTH_TOKEN_KEY = "phohuyen_auth_token";

export function getAuthToken() {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAuthToken(token) {
  if (typeof window === "undefined") return;
  try {
    if (token) {
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      window.localStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export const DEFAULT_CATEGORIES = [
  "Phở Bò",
  "Phở Gà",
  "Bún & Miến",
  "Cơm Trưa",
  "Món Phụ",
  "Đồ Uống",
  "Tráng Miệng",
];

export function formatVND(price) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(Number(price) || 0);
}

async function parseError(response) {
  try {
    const data = await response.json();
    if (data?.errors) {
      const messages = Object.values(data.errors).flat();
      if (messages.length > 0) return messages.join(" ");
    }
    if (data?.message) return data.message;
    if (data?.title) return data.title;
  } catch {
    // Ignore non-JSON error body
  }
  return `Lỗi máy chủ (${response.status})`;
}

async function requestJson(path, options = {}) {
  const { timeoutMs = 5000, headers = {}, ...fetchOptions } = options;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const token = getAuthToken();
  const mergedHeaders = {
    ...headers,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      cache: "no-store",
      ...fetchOptions,
      headers: mergedHeaders,
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(await parseError(response));
    }
    if (response.status === 204) return null;
    const text = await response.text();
    return text ? JSON.parse(text) : null;
  } finally {
    clearTimeout(timer);
  }
}

// Auth
export function loginApi(payload) {
  return requestJson("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function registerApi(payload) {
  return requestJson("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function googleLoginApi(idToken) {
  return requestJson("/api/auth/google", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
}

export function fetchMeApi() {
  return requestJson("/api/auth/me");
}

// Users & Permissions (Admin)
export function fetchUsersApi() {
  return requestJson("/api/users");
}

export function createUserApi(payload) {
  return requestJson("/api/users", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateUserAccessApi(userId, payload) {
  return requestJson(`/api/users/${encodeURIComponent(userId)}/access`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function deleteUserApi(userId) {
  return requestJson(`/api/users/${encodeURIComponent(userId)}`, {
    method: "DELETE",
  });
}

// Foods
export function fetchFoods() {
  return requestJson("/api/foods");
}

export function createFood(payload) {
  return requestJson("/api/foods", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateFood(id, payload) {
  return requestJson(`/api/foods/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, id }),
  });
}

export function toggleFoodAvailabilityApi(id, isAvailable) {
  return requestJson(`/api/foods/${id}/availability`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(
      isAvailable === undefined ? {} : { isAvailable }
    ),
  });
}

export function deleteFood(id) {
  return requestJson(`/api/foods/${id}`, {
    method: "DELETE",
  });
}

// Locations
export function fetchLocations() {
  return requestJson("/api/locations");
}

export function createLocationApi(payload) {
  return requestJson("/api/locations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateLocationApi(id, payload) {
  return requestJson(`/api/locations/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, id }),
  });
}

export function deleteLocationApi(id) {
  return requestJson(`/api/locations/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

// Delivery Profiles
export function fetchDeliveryProfiles() {
  return requestJson("/api/delivery-profiles");
}

export function createDeliveryProfileApi(payload) {
  return requestJson("/api/delivery-profiles", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateDeliveryProfileApi(id, payload) {
  return requestJson(`/api/delivery-profiles/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, id }),
  });
}

export function deleteDeliveryProfileApi(id) {
  return requestJson(`/api/delivery-profiles/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

// Daily Menus
export function fetchDailyMenus() {
  return requestJson("/api/daily-menus");
}

export function upsertDailyMenuApi(date, payload) {
  return requestJson(`/api/daily-menus/${encodeURIComponent(date)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, date }),
  });
}

// Orders
export function fetchOrders() {
  return requestJson("/api/orders");
}

export function createOrderApi(payload) {
  return requestJson("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function toggleOrderPreparedApi(id, value) {
  return requestJson(`/api/orders/${encodeURIComponent(id)}/prepared`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value === undefined ? {} : { value }),
  });
}

export function toggleOrderPaidApi(id, value) {
  return requestJson(`/api/orders/${encodeURIComponent(id)}/paid`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(value === undefined ? {} : { value }),
  });
}

export function updateOrderStatusApi(id, status) {
  return requestJson(`/api/orders/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
}

export function cancelOrderApi(id) {
  return requestJson(`/api/orders/${encodeURIComponent(id)}/cancel`, {
    method: "POST",
  });
}

// Notifications
export function fetchNotifications() {
  return requestJson("/api/notifications");
}

export function markNotificationReadApi(id) {
  return requestJson(`/api/notifications/${encodeURIComponent(id)}/read`, {
    method: "PATCH",
  });
}

export function markAllNotificationsReadApi(role) {
  const qs = role ? `?role=${encodeURIComponent(role)}` : "";
  return requestJson(`/api/notifications/read-all${qs}`, {
    method: "POST",
  });
}

// Vouchers
export function fetchVouchers() {
  return requestJson("/api/vouchers");
}

export function createVoucherApi(payload) {
  return requestJson("/api/vouchers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateVoucherApi(id, payload) {
  return requestJson(`/api/vouchers/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...payload, id }),
  });
}

export function toggleVoucherApi(id) {
  return requestJson(`/api/vouchers/${encodeURIComponent(id)}/toggle`, {
    method: "PATCH",
  });
}

export function deleteVoucherApi(id) {
  return requestJson(`/api/vouchers/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function fetchRedeemedVouchers() {
  return requestJson("/api/vouchers/redeemed");
}

export function redeemVoucherApi(id, customerName) {
  return requestJson(`/api/vouchers/${encodeURIComponent(id)}/redeem`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ customerName }),
  });
}

// Settings
export function fetchSettings() {
  return requestJson("/api/settings");
}

export function updateSettingsApi(payload) {
  return requestJson("/api/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

// MoMo Payment
export function createMoMoPaymentApi(orderIds) {
  return requestJson("/api/payments/momo/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ orderIds }),
  });
}

export function verifyMoMoPaymentApi(payload) {
  return requestJson("/api/payments/momo/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}
