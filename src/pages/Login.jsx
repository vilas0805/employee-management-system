import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { loginAdmin } from "../api/authApi";
import { hashPassword } from "../utils/hash";
import PasswordInput from "../components/PasswordInput";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const newErrors = {};
    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      newErrors.email = "Enter a valid email";
    if (!form.password) newErrors.password = "Password is required";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    try {
      setLoading(true);
      const email = form.email.trim().toLowerCase();
      const passwordHash = await hashPassword(email, form.password);
      const res = await loginAdmin(email, passwordHash);
      if (res.data.length === 0) {
        toast.error("Invalid email or password");
        return;
      }
      login(res.data[0]);
      toast.success("Logged in successfully");
      navigate("/");
    } catch (err) {
      if (err.message === "NO_CRYPTO") {
        toast.error("Please open this app on localhost or an https address");
      } else {
        toast.error("Cannot reach the server. Is `npm run server` running?");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <form
        onSubmit={handleSubmit}
        autoComplete="off"
        className="w-full max-w-sm rounded-xl bg-white p-6 shadow"
      >
        <h2 className="mb-1 text-2xl font-bold text-slate-800">Admin Login</h2>
        <p className="mb-6 text-sm text-slate-500">
          Employee Management System
        </p>

        <label className="mb-1 block text-sm font-medium text-slate-700">
          Email
        </label>
        <input
          type="text"
          name="email"
          autoComplete="off"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
        />
        {errors.email && (
          <p className="mt-1 text-xs text-red-500">{errors.email}</p>
        )}

        <label className="mb-1 mt-4 block text-sm font-medium text-slate-700">
          Password
        </label>
        <PasswordInput
          name="password"
          value={form.password}
          onChange={handleChange}
          placeholder="Password"
        />
        {errors.password && (
          <p className="mt-1 text-xs text-red-500">{errors.password}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="mt-4 text-center text-sm text-slate-600">
          New here?{" "}
          <Link to="/register" className="font-medium text-blue-600 hover:underline">
            Create an admin account
          </Link>
        </p>
      </form>
    </div>
  );
}
