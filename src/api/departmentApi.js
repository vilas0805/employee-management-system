import api from "./axios";

export const getDepartments = (adminId) =>
  api.get("/departments", { params: { adminId } });
export const addDepartment = (adminId, data) =>
  api.post("/departments", { ...data, adminId });
export const updateDepartment = (adminId, id, data) =>
  api.put(`/departments/${id}`, { ...data, adminId });
export const deleteDepartment = (id) => api.delete(`/departments/${id}`);
