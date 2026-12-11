import { useEffect, useState } from "react";
import { getEmployees } from "../api/employeeApi";
import { getDepartments } from "../api/departmentApi";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { admin } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [empRes, depRes] = await Promise.all([
        getEmployees(admin.id),
        getDepartments(admin.id),
      ]);
      setEmployees(empRes.data);
      setDepartments(depRes.data);
    } catch {
      setError("Could not load data. Is `npm run server` running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const total = employees.length;
  const active = employees.filter((e) => e.status === "active").length;
  const inactive = total - active;

  return (
    <div>
      <h2 className="mb-4 text-2xl font-bold text-slate-800">Dashboard</h2>

      {loading && <p className="text-slate-500">Loading...</p>}

      {!loading && error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          <p>{error}</p>
          <button onClick={loadData} className="mt-2 font-medium underline">
            Try again
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Employees" value={total} color="blue" />
          <StatCard title="Active Employees" value={active} color="green" />
          <StatCard title="Inactive Employees" value={inactive} color="red" />
          <StatCard
            title="Total Departments"
            value={departments.length}
            color="purple"
          />
        </div>
      )}
    </div>
  );
}
