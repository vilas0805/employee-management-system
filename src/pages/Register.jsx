import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { findAdminByEmail, registerAdmin } from "../api/authApi";
import { hashPassword } from "../utils/hash";
import PasswordInput from "../components/PasswordInput";
import { useAuth } from "../context/AuthContext";

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500";

export default function Register() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) return <Navigate to="/" replace />;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const newErrors = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    else if (form.name.trim().length < 3)
      newErrors.name = "Name must be at least 3 characters";

    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      newErrors.email = "Enter a valid email";

    if (!form.password) newErrors.password = "Password is required";
    else if (form.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";

    if (!form.confirmPassword)
      newErrors.confirmPassword = "Please confirm your password";
    else if (form.confirmPassword !== form.password)
      newErrors.confirmPassword = "Passwords do not match";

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

      const existing = await findAdminByEmail(email);
      if (existing.data.length > 0) {
        setErrors({ email: "An account with this email already exists" });
        return;
      }

      const passwordHash = await hashPassword(email, form.password);
      const res = await registerAdmin({
        name: form.name.trim(),
        email,
        passwordHash,
      });

      login(res.data);
      toast.success("Account created. Welcome!");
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
        <h2 className="mb-1 text-2xl font-bold text-slate-800">
          Create Admin Account
        </h2>
        <p className="mb-6 text-sm text-slate-500">
          You will manage your own employees, departments and attendance.
        </p>

        <label className="mb-1 block text-sm font-medium text-slate-700">
          Full name
        </label>
        <input
          type="text"
          name="name"
          autoComplete="off"
          value={form.name}
          onChange={handleChange}
          placeholder="e.g. Riya Sharma"
          className={inputClass}
        />
        {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name}</p>}

        <label className="mb-1 mt-4 block text-sm font-medium text-slate-700">
          Email
        </label>
        <input
          type="text"
          name="email"
          autoComplete="off"
          value={form.email}
          onChange={handleChange}
          placeholder="you@example.com"
          className={inputClass}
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
          placeholder="At least 6 characters"
        />
        {errors.password && (
          <p className="mt-1 text-xs text-red-500">{errors.password}</p>
        )}

        <label className="mb-1 mt-4 block text-sm font-medium text-slate-700">
          Confirm password
        </label>
        <PasswordInput
          name="confirmPassword"
          value={form.confirmPassword}
          onChange={handleChange}
          placeholder="Type the password again"
        />
        {errors.confirmPassword && (
          <p className="mt-1 text-xs text-red-500">{errors.confirmPassword}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-blue-600 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create account"}
        </button>

        <p className="mt-4 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-blue-600 hover:underline">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
