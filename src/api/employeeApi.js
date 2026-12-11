import api from "./axios";

export const getEmployees = (adminId) =>
  api.get("/employees", { params: { adminId } });

export const getEmployeeById = async (id, adminId) => {
  const res = await api.get(`/employees/${id}`);
  if (res.data.adminId !== adminId) {
    const error = new Error("Not found");
    error.response = { status: 404 };
    throw error;
  }
  return res;
};

export const addEmployee = (adminId, data) =>
  api.post("/employees", { ...data, adminId });
export const updateEmployee = (adminId, id, data) =>
  api.put(`/employees/${id}`, { ...data, adminId });
export const deleteEmployee = (id) => api.delete(`/employees/${id}`);
