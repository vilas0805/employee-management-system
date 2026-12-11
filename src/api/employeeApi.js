
import { supabase } from "../utils/supabase";

export const getEmployees = (adminId) =>
  supabase
    .from("employees")
    .select("*")
    .eq("admin_id", adminId)
    .order("id", { ascending: false });

export const getEmployeeById = (id, adminId) =>
  supabase
    .from("employees")
    .select("*")
    .eq("id", id)
    .eq("admin_id", adminId)
    .single();

export const addEmployee = (adminId, data) =>
  supabase
    .from("employees")
    .insert({ ...data, admin_id: adminId })
    .select()
    .single();

export const updateEmployee = (adminId, id, data) =>
  supabase
    .from("employees")
    .update(data)
    .eq("id", id)
    .eq("admin_id", adminId)
    .select()
    .single();

export const deleteEmployee = (id, adminId) =>
  supabase
    .from("employees")
    .delete()
    .eq("id", id)
    .eq("admin_id", adminId);
