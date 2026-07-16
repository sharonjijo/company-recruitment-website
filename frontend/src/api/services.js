import client from "./client";

export const authService = {
  getCsrf: () => client.get("/auth/csrf/"),
  login: (data) => client.post("/auth/login/", data),
  logout: () => client.post("/auth/logout/"),
  me: () => client.get("/auth/me/"),
  register: (data) => client.post("/auth/register/", data),
  changePassword: (data) => client.post("/auth/change-password/", data),
};

export const jobService = {
  list: (params = {}) => client.get("/jobs/", { params }),
  featured: () => client.get("/jobs/featured/"),
  filters: () => client.get("/jobs/filters/"),
  detail: (slug) => client.get(`/jobs/${slug}/`),
  incrementViews: (slug) => client.post(`/jobs/${slug}/increment_views/`),
  create: (data) => client.post("/jobs/", data),
  update: (slug, data) => client.patch(`/jobs/${slug}/`, data),
  publish: (slug) => client.post(`/jobs/${slug}/publish/`),
  close: (slug) => client.post(`/jobs/${slug}/close/`),
  remove: (slug) => client.delete(`/jobs/${slug}/`),
};

export const departmentService = {
  list: () => client.get("/departments/"),
  create: (data) => client.post("/departments/", data),
  update: (id, data) => client.patch(`/departments/${id}/`, data),
  remove: (id) => client.delete(`/departments/${id}/`),
};

export const candidateService = {
  apply: (data) => client.post("/candidates/apply/", data),
  list: (params = {}) => client.get("/candidates/", { params }),
  detail: (id) => client.get(`/candidates/${id}/`),
  update: (id, data) => client.patch(`/candidates/${id}/`, data),
  retrySync: (id) => client.post(`/candidates/${id}/retry_sync/`),
  bulkStatus: (ids, status) => client.post("/candidates/bulk_status/", { ids, status }),
  bulkDelete: (ids) => client.post("/candidates/bulk_delete/", { ids }),
  bulkAssign: (ids, recruiter_id) => client.post("/candidates/bulk_assign/", { ids, recruiter_id }),
  assign: (id, recruiter_id) => client.post(`/candidates/${id}/assign/`, { recruiter_id }),
};

export const interviewService = {
  list: (params = {}) => client.get("/interviews/", { params }),
  create: (data) => client.post("/interviews/", data),
  update: (id, data) => client.patch(`/interviews/${id}/`, data),
  feedback: (id, data) => client.post(`/interviews/${id}/feedback/`, data),
};

export const notificationService = {
  list: (params = {}) => client.get("/notifications/", { params }),
  unreadCount: () => client.get("/notifications/unread_count/"),
  markRead: (id) => client.post(`/notifications/${id}/mark_read/`),
  markAllRead: () => client.post("/notifications/mark_all_read/"),
};

export const integrationService = {
  configList: () => client.get("/integrations/config/"),
  configDetail: (id) => client.get(`/integrations/config/${id}/`),
  createConfig: (data) => client.post("/integrations/config/", data),
  updateConfig: (id, data) => client.patch(`/integrations/config/${id}/`, data),
  test: (id) => client.post(`/integrations/config/${id}/test_connection/`),
  connect: (id) => client.post(`/integrations/config/${id}/connect/`),
  disconnect: (id) => client.post(`/integrations/config/${id}/disconnect/`),
  retryFailed: () => client.post("/integrations/retry_failed/"),
  logs: (params = {}) => client.get("/integrations/logs/", { params }),
};

export const dashboardService = {
  overview: () => client.get("/dashboard/overview/"),
  analytics: () => client.get("/dashboard/analytics/"),
};

export const reportService = {
  summary: (params = {}) => client.get("/reports/summary/", { params }),
  exportCsv: () => client.get("/reports/export/candidates/"),
};

export const settingsService = {
  get: () => client.get("/settings/company/"),
  update: (data) => client.patch("/settings/company/", data),
};

export const contactService = {
  get: () => client.get("/settings/contact/"),
};
