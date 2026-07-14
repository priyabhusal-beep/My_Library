import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export const authAPI = {
  register: (data) => api.post("/auth/register", data),

  login: (data) => api.post("/auth/login", data),

  adminLogin: (data) =>
    api.post("/auth/admin-login", data),

  verify: () => api.get("/auth/verify"),
};

export const booksAPI = {
  getAll: () => api.get("/books"),
  getById: (id) => api.get(`/books/${id}`),
  search: (query, category) =>
    api.get("/books/search", { params: { query, category } }),
  getCategories: () => api.get("/books/categories"),
  add: (formData) => api.post("/books", formData),
  update: (id, formData) => api.put(`/books/${id}`, formData),
  delete: (id) => api.delete(`/books/${id}`),
};

export const wishlistAPI = {
  add: (bookId) => api.post("/wishlist", { book_id: bookId }),
  getAll: () => api.get("/wishlist"),
  remove: (bookId) => api.delete(`/wishlist/${bookId}`),
  check: (bookId) => api.get(`/wishlist/check/${bookId}`),
};
export const transactionsAPI = {
  borrow: ({
    bookId,
    duration,
    rentalFee,
    paymentMethod = "cash",
    paymentStatus = "pending",
  }) =>
    api.post("/transactions/borrow", {
      book_id: bookId,
      duration,
      rental_fee: rentalFee,
      payment_method: paymentMethod,
      payment_status: paymentStatus,
    }),

  confirmStripeBorrow: (sessionId) =>
    api.post("/transactions/confirm-stripe", {
      session_id: sessionId,
    }),

  return: (transactionId) =>
    api.post("/transactions/return", {
      transaction_id: transactionId,
    }),

  getAll: () => api.get("/transactions"),

  getAllAdmin: () =>
    api.get("/transactions/admin/all"),

  getById: (id) =>
    api.get(`/transactions/${id}`),
};

export const finesAPI = {
  getMy: () => api.get("/fines/my"),

  getAllAdmin: (params = {}) =>
    api.get("/fines", { params }),

  pay: (fineId) =>
    api.put(`/fines/pay/${fineId}`),

  calculate: (transactionId) =>
    api.get(`/fines/calculate/${transactionId}`),
};

export const reviewsAPI = {
  add: (bookId, rating, reviewText) =>
    api.post("/reviews", {
      book_id: bookId,
      rating,
      review_text: reviewText,
    }),

  getByBook: (bookId) => api.get(`/reviews/${bookId}`),

  delete: (reviewId) => api.delete(`/reviews/${reviewId}`),
};

export const adminAPI = {
  getUsers: () => api.get("/users"),
  getBorrows: () => api.get("/transactions/admin/all"),
};

export const analyticsAPI = {
  getAdminStats: () => api.get("/analytics/admin-stats"),
};

export const paymentAPI = {
  createCheckoutSession: (data) =>
    api.post("/payments/create-checkout-session", data),

  getCheckoutSession: (sessionId) =>
    api.get(`/payments/checkout-session/${sessionId}`),
};

export const userAPI = {
  getProfile: () => api.get("/users/me"),

  updateProfile: (formData) =>
    api.put("/users/me", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }),
};
export const notificationAPI = {
  send: (data) => api.post("/notifications/send", data),
  getMy: () => api.get("/notifications/my"),
  markRead: (id) => api.put(`/notifications/read/${id}`),
};
export const feedbackAPI = {
  submit: (data) => api.post("/feedback", data),

  getMy: () => api.get("/feedback/my"),

  getAllAdmin: (params = {}) =>
    api.get("/feedback/admin/all", { params }),

  updateAdmin: (feedbackId, data) =>
    api.put(`/feedback/admin/${feedbackId}`, data),
};


export default api;