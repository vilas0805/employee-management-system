
import { supabase } from "../utils/supabase";

export const getDepartments = (adminId) =>
  supabase
    .from("departments")
    .select("*")
    .eq("admin_id", adminId)
    .order("id", { ascending: true });

export const addDepartment = (adminId, data) =>
  supabase
    .from("departments")
    .insert({ ...data, admin_id: adminId })
    .select()
    .single();

export const updateDepartment = (adminId, id, data) =>
  supabase
    .from("departments")
    .update(data)
    .eq("id", id)
    .eq("admin_id", adminId)
    .select()
    .single();

export const deleteDepartment = (id, adminId) =>
  supabase
    .from("departments")
    .delete()
    .eq("id", id)
    .eq("admin_id", adminId);
