
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getEmployeeById } from "../api/employeeApi";
import { getDepartments } from "../api/departmentApi";
import StatusBadge from "../components/StatusBadge";
import { useAuth } from "../context/AuthContext";

function Detail({ label, children }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-slate-800">
        {children || "-"}
      </p>
    </div>
  );
}

export default function EmployeeDetails() {
  const { admin } = useAuth();
  const { id } = useParams();

  const [employee, setEmployee] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        if (!admin?.id) {
          setError("Please login again.");
          return;
        }

        setLoading(true);
        setError("");

        const [empRes, depRes] = await Promise.all([
          getEmployeeById(id, admin.id),
          getDepartments(admin.id),
        ]);

        if (empRes.error) {
          if (empRes.error.code === "PGRST116") {
            setError("This employee was not found.");
            return;
          }
          throw empRes.error;
        }

        if (depRes.error) throw depRes.error;

        setEmployee(empRes.data);
        setDepartments(depRes.data || []);
      } catch (err) {
        console.error("Employee details loading error:", err);
        setError(err.message || "Could not load employee details.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, admin?.id]);

  if (loading) {
    return <p className="text-slate-500">Loading...</p>;
  }

  if (error || !employee) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
        <p>{error || "Employee not found."}</p>
        <Link
          to="/employees"
          className="mt-2 inline-block font-medium underline"
        >
          Back to the employee list
        </Link>
      </div>
    );
  }

  const departmentName =
    departments.find(
      (d) => String(d.id) === String(employee.department_id)
    )?.name ?? "-";

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">
          Employee Details
        </h2>

        <div className="flex gap-2">
          <Link
            to="/employees"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
          >
            Back
          </Link>

          <Link
            to={`/employees/edit/${employee.id}`}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Edit
          </Link>
        </div>
      </div>

      <div className="rounded-xl bg-white p-6 shadow">
        <div className="mb-6 flex items-center gap-3 border-b pb-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-lg font-bold text-blue-600">
            {(employee.name || "?").charAt(0).toUpperCase()}
          </div>

          <div>
            <p className="text-lg font-semibold text-slate-800">
              {employee.name}
            </p>
            <p className="text-sm text-slate-500">
              {employee.designation}
            </p>
          </div>

          <div className="ml-auto">
            <StatusBadge status={employee.status} />
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Detail label="Employee ID">
            {employee.employee_id}
          </Detail>

          <Detail label="Department">
            {departmentName}
          </Detail>

          <Detail label="Email">
            {employee.email}
          </Detail>

          <Detail label="Mobile">
            {employee.mobile}
          </Detail>

          <Detail label="Joining Date">
            {employee.joining_date}
          </Detail>

          <Detail label="Salary">
            ₹ {Number(employee.salary || 0).toLocaleString("en-IN")}
          </Detail>

          <div className="sm:col-span-2">
            <Detail label="Address">
              {employee.address}
            </Detail>
          </div>
        </div>
      </div>
    </div>
  );
}
