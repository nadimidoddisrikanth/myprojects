const API_BASE = '/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const headers = {
    ...options.headers,
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Do not set Content-Type if sending FormData (browser sets boundary)
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = headers['Content-Type'] || 'application/json';
  }

  const config = {
    ...options,
    headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMsg = data.message || `Request failed with status ${response.status}`;
    const error = new Error(errorMsg);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  auth: {
    login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
    register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    getMe: () => request('/auth/me'),
    getNotifications: () => request('/auth/notifications'),
    markNotificationRead: (id) => request(`/auth/notifications/${id}/read`, { method: 'PATCH' }),
  },

  // Food Listings
  food: {
    getListings: (params = {}) => {
      const searchParams = new URLSearchParams(params);
      return request(`/food?${searchParams.toString()}`);
    },
    getListingById: (id) => request(`/food/${id}`),
    getCategories: () => request('/food/categories'),
    createListing: (formData) => request('/food', { method: 'POST', body: formData }),
    updateListing: (id, formData) => request(`/food/${id}`, { method: 'PUT', body: formData }),
    deleteListing: (id) => request(`/food/${id}`, { method: 'DELETE' }),
    reportUnsafe: (id, data) => request(`/food/${id}/report`, { method: 'POST', body: JSON.stringify(data) }),
  },

  // Restaurants
  restaurants: {
    getAll: () => request('/restaurants'),
    getById: (id) => request(`/restaurants/${id}`),
    getDashboard: () => request('/restaurants/dashboard'),
    getOrders: () => request('/restaurants/orders'),
    updateProfile: (data) => request('/restaurants/profile', { method: 'PATCH', body: JSON.stringify(data) }),
  },

  // Orders & Cart
  orders: {
    validateCart: (items) => request('/orders/cart/validate', { method: 'POST', body: JSON.stringify({ items }) }),
    createOrder: (orderData) => request('/orders', { method: 'POST', body: JSON.stringify(orderData) }),
    getMyOrders: () => request('/orders/my-orders'),
    getOrderById: (id) => request(`/orders/${id}`),
    updateStatus: (id, status) => request(`/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    cancelOrder: (id) => request(`/orders/${id}/cancel`, { method: 'POST' }),
  },

  // Organisations
  organisations: {
    getMe: () => request('/organisations/me'),
    getBulkListings: () => request('/organisations/bulk-listings'),
    createBulkOrder: (orderData) => request('/organisations/bulk-orders', { method: 'POST', body: JSON.stringify(orderData) }),
  },

  // Admin
  admin: {
    getDashboard: () => request('/admin/dashboard'),
    getUsers: (params = {}) => request(`/admin/users?${new URLSearchParams(params).toString()}`),
    updateUserStatus: (id, status) => request(`/admin/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    getRestaurants: () => request('/admin/restaurants'),
    updateApproval: (id, approval_status) => request(`/admin/restaurants/${id}/approval`, { method: 'PATCH', body: JSON.stringify({ approval_status }) }),
    getListings: () => request('/admin/listings'),
    updateListingStatus: (id, listing_status) => request(`/admin/listings/${id}/status`, { method: 'PATCH', body: JSON.stringify({ listing_status }) }),
    getOrders: () => request('/admin/orders'),
    getFoodRescue: () => request('/admin/food-rescue'),
    getReports: () => request('/admin/reports'),
    updateReportStatus: (id, status) => request(`/admin/reports/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    createCategory: (data) => request('/admin/categories', { method: 'POST', body: JSON.stringify(data) }),
  },

  // Impact
  impact: {
    getStats: () => request('/impact'),
  },
};
