import api from "./axios";

export const getAttendance = (adminId) =>
  api.get("/attendance", { params: { adminId } });

export const getAttendanceByEmployeeAndDate = (employeeId, date) =>
  api.get("/attendance", { params: { employeeId, date } });

export const checkIn = (adminId, data) =>
  api.post("/attendance", { ...data, adminId });
export const checkOut = (id, data) => api.patch(`/attendance/${id}`, data);
