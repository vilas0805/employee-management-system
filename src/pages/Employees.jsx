
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { getEmployees, deleteEmployee } from "../api/employeeApi";
import { getDepartments } from "../api/departmentApi";
import StatusBadge from "../components/StatusBadge";
import ConfirmDialog from "../components/ConfirmDialog";
import { useAuth } from "../context/AuthContext";

export default function Employees() {
  const { admin } = useAuth();

  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = async () => {
    try {
      if (!admin?.id) {
        setError("Please login again.");
        return;
      }

      setLoading(true);
      setError("");

      const [empRes, depRes] = await Promise.all([
        getEmployees(admin.id),
        getDepartments(admin.id),
      ]);

      if (empRes.error) throw empRes.error;
      if (depRes.error) throw depRes.error;

      setEmployees(empRes.data || []);
      setDepartments(depRes.data || []);
    } catch (err) {
      console.error("Employees loading error:", err);
      setError(err.message || "Could not load employees. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [admin?.id]);

  const getDepartmentName = (depId) =>
    departments.find((d) => String(d.id) === String(depId))?.name ?? "-";

  const filteredEmployees = useMemo(() => {
    const text = search.trim().toLowerCase();

    return employees.filter((emp) => {
      const matchesName = (emp.name || "").toLowerCase().includes(text);

      const matchesDepartment =
        departmentFilter === "" ||
        String(emp.department_id) === departmentFilter;

      const matchesStatus =
        statusFilter === "" || emp.status === statusFilter;

      return matchesName && matchesDepartment && matchesStatus;
    });
  }, [employees, search, departmentFilter, statusFilter]);

  const hasFilters = search || departmentFilter || statusFilter;

  const clearFilters = () => {
    setSearch("");
    setDepartmentFilter("");
    setStatusFilter("");
  };

  const confirmDelete = async () => {
    if (!toDelete || !admin?.id) return;

    try {
      setDeleting(true);

      const result = await deleteEmployee(toDelete.id, admin.id);

      if (result.error) throw result.error;

      toast.success("Employee deleted successfully");
      setToDelete(null);

      await loadData();
    } catch (err) {
      console.error("Employee delete error:", err);
      toast.error(err.message || "Could not delete the employee");
    } finally {
      setDeleting(false);
    }
  };

  const filterClass =
    "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500";

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">Employees</h2>

        <Link
          to="/employees/add"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Add Employee
        </Link>
      </div>

      {loading && <p className="text-slate-500">Loading...</p>}

      {!loading && error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          <p>{error}</p>
          <button onClick={loadData} className="mt-2 font-medium underline">
            Try again
          </button>
        </div>
      )}

      {!loading && !error && employees.length === 0 && (
        <p className="rounded-lg bg-white p-6 text-center text-slate-500 shadow">
          No employees yet. Click "Add Employee" to create one.
        </p>
      )}

      {!loading && !error && employees.length > 0 && (
        <>
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name..."
              autoComplete="off"
              className={`${filterClass} sm:flex-1`}
            />

            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className={filterClass}
            >
              <option value="">All Departments</option>

              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className={filterClass}
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
              >
                Clear
              </button>
            )}
          </div>

          <p className="mb-2 text-sm text-slate-500">
            Showing {filteredEmployees.length} of {employees.length} employees
          </p>

          {filteredEmployees.length === 0 ? (
            <p className="rounded-lg bg-white p-6 text-center text-slate-500 shadow">
              No employees match this search or filter.
            </p>
          ) : (
            <div className="overflow-x-auto rounded-xl bg-white shadow">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Emp ID</th>
                    <th className="px-4 py-3">Name</th>
                    <th className="px-4 py-3">Department</th>
                    <th className="px-4 py-3">Designation</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="border-t">
                      <td className="px-4 py-3">{emp.employee_id}</td>

                      <td className="px-4 py-3 font-medium text-slate-800">
                        {emp.name}
                      </td>

                      <td className="px-4 py-3">
                        {getDepartmentName(emp.department_id)}
                      </td>

                      <td className="px-4 py-3">{emp.designation}</td>

                      <td className="px-4 py-3">
                        <StatusBadge status={emp.status} />
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <Link
                          to={`/employees/${emp.id}`}
                          className="mr-2 rounded border border-slate-200 px-3 py-1 text-slate-600 hover:bg-slate-50"
                        >
                          View
                        </Link>

                        <Link
                          to={`/employees/edit/${emp.id}`}
                          className="mr-2 rounded border border-blue-200 px-3 py-1 text-blue-600 hover:bg-blue-50"
                        >
                          Edit
                        </Link>

                        <button
                          onClick={() => setToDelete(emp)}
                          className="rounded border border-red-200 px-3 py-1 text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete employee?"
          message={`"${toDelete.name}" (${toDelete.employee_id}) will be deleted permanently.`}
          loading={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
