
import { supabase } from "../utils/supabase";

export const getAttendance = (adminId) =>
  supabase
    .from("attendance")
    .select("*")
    .eq("admin_id", adminId)
    .order("attendance_date", { ascending: false });

export const getAttendanceByEmployeeAndDate = (
  employeeId,
  date,
  adminId
) =>
  supabase
    .from("attendance")
    .select("*")
    .eq("employee_id", employeeId)
    .eq("attendance_date", date)
    .eq("admin_id", adminId)
    .maybeSingle();

export const checkIn = (adminId, data) =>
  supabase
    .from("attendance")
    .insert({ ...data, admin_id: adminId })
    .select()
    .single();

export const checkOut = (id, data, adminId) =>
  supabase
    .from("attendance")
    .update(data)
    .eq("id", id)
    .eq("admin_id", adminId)
    .select()
    .single();
