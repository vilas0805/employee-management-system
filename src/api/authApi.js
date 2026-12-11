import api from "./axios";

export const loginAdmin = (email, passwordHash) =>
  api.get("/admins", { params: { email, passwordHash } });

export const findAdminByEmail = (email) =>
  api.get("/admins", { params: { email } });

export const registerAdmin = (data) =>
  api.post("/admins", { ...data, createdAt: new Date().toISOString() });
