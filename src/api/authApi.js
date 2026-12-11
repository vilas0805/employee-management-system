
import { supabase } from "../utils/supabase";

export const loginAdmin = (email, password) =>
  supabase.auth.signInWithPassword({
    email,
    password,
  });

export const registerAdmin = ({ name, email, password }) =>
  supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        name,
      },
    },
  });

export const logoutAdmin = () =>
  supabase.auth.signOut();
