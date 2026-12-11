
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import {
  getEmployees,
  getEmployeeById,
  addEmployee,
  updateEmployee,
} from "../api/employeeApi";
import { getDepartments } from "../api/departmentApi";
import FormField from "../components/FormField";
import { useAuth } from "../context/AuthContext";
import { validateEmployee, getToday } from "../utils/validators";

const emptyForm = {
  name: "",
  email: "",
  mobile: "",
  empCode: "",
  departmentId: "",
  designation: "",
  joiningDate: "",
  salary: "",
  address: "",
  status: "active",
};

const inputClass =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500";

export default function EmployeeForm() {
  const { admin } = useAuth();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setLoadError("");

        if (!admin?.id) {
          throw new Error("Admin session not found.");
        }

        const [depRes, empRes] = await Promise.all([
          getDepartments(admin.id),
          getEmployees(admin.id),
        ]);

        if (depRes.error) throw depRes.error;
        if (empRes.error) throw empRes.error;

        setDepartments(depRes.data || []);
        setEmployees(empRes.data || []);

        if (isEdit) {
          const res = await getEmployeeById(id, admin.id);

          if (res.error) {
            if (res.error.code === "PGRST116") {
              setLoadError("This employee was not found.");
              return;
            }
            throw res.error;
          }

          const e = res.data;

          setForm({
            name: e.name || "",
            email: e.email || "",
            mobile: e.mobile || "",
            empCode: e.employee_id || "",
            departmentId: String(e.department_id || ""),
            designation: e.designation || "",
            joiningDate: e.joining_date || "",
            salary: String(e.salary ?? ""),
            address: e.address || "",
            status: e.status || "active",
          });
        }
      } catch (err) {
        console.error("Employee form loading error:", err);
        setLoadError(
          err.message || "Could not load employee data. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [id, isEdit, admin?.id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!admin?.id) {
      toast.error("Please login again.");
      return;
    }

    const newErrors = validateEmployee(
      form,
      employees,
      isEdit ? id : null
    );

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      toast.error("Please fix the fields marked in red");
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      mobile: form.mobile.trim(),
      employee_id: form.empCode.trim().toUpperCase(),
      department_id: Number(form.departmentId),
      designation: form.designation.trim(),
      joining_date: form.joiningDate,
      salary: Number(form.salary),
      address: form.address.trim(),
      status: form.status,
    };

    try {
      setSaving(true);

      let result;

      if (isEdit) {
        result = await updateEmployee(admin.id, id, payload);
      } else {
        result = await addEmployee(admin.id, payload);
      }

      if (result.error) {
        throw result.error;
      }

      toast.success(
        isEdit ? "Employee updated successfully" : "Employee added successfully"
      );

      navigate("/employees");
    } catch (err) {
      console.error("Employee save error:", err);
      toast.error(err.message || "Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-slate-500">Loading...</p>;
  }

  if (loadError) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
        <p>{loadError}</p>
        <Link
          to="/employees"
          className="mt-2 inline-block font-medium underline"
        >
          Back to the employee list
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4 text-2xl font-bold text-slate-800">
        {isEdit ? "Edit Employee" : "Add Employee"}
      </h2>

      {departments.length === 0 && (
        <div className="mb-4 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
          You have no departments yet.{" "}
          <Link to="/departments" className="font-medium underline">
            Add a department first
          </Link>
          , then come back to add employees.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        autoComplete="off"
        className="grid gap-4 rounded-xl bg-white p-6 shadow md:grid-cols-2"
      >
        <FormField label="Employee Name" error={errors.name}>
          <input
            type="text"
            name="name"
            autoComplete="off"
            value={form.name}
            onChange={handleChange}
            placeholder="e.g. Rahul Deshmukh"
            className={inputClass}
          />
        </FormField>

        <FormField label="Email" error={errors.email}>
          <input
            type="text"
            name="email"
            autoComplete="off"
            value={form.email}
            onChange={handleChange}
            placeholder="rahul@example.com"
            className={inputClass}
          />
        </FormField>

        <FormField label="Mobile Number" error={errors.mobile}>
          <input
            type="text"
            name="mobile"
            autoComplete="off"
            value={form.mobile}
            onChange={handleChange}
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit number"
            className={inputClass}
          />
        </FormField>

        <FormField label="Employee ID" error={errors.empCode}>
          <input
            type="text"
            name="empCode"
            autoComplete="off"
            value={form.empCode}
            onChange={handleChange}
            placeholder="e.g. EMP011"
            className={inputClass}
          />
        </FormField>

        <FormField label="Department" error={errors.departmentId}>
          <select
            name="departmentId"
            value={form.departmentId}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="">-- Select a department --</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Designation" error={errors.designation}>
          <input
            type="text"
            name="designation"
            autoComplete="off"
            value={form.designation}
            onChange={handleChange}
            placeholder="e.g. Frontend Developer"
            className={inputClass}
          />
        </FormField>

        <FormField label="Joining Date" error={errors.joiningDate}>
          <input
            type="date"
            name="joiningDate"
            value={form.joiningDate}
            onChange={handleChange}
            max={getToday()}
            className={inputClass}
          />
        </FormField>

        <FormField label="Salary (₹)" error={errors.salary}>
          <input
            type="number"
            name="salary"
            value={form.salary}
            onChange={handleChange}
            placeholder="e.g. 45000"
            className={inputClass}
          />
        </FormField>

        <FormField label="Status" error={errors.status}>
          <select
            name="status"
            value={form.status}
            onChange={handleChange}
            className={inputClass}
          >
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </FormField>

        <FormField
          label="Address"
          error={errors.address}
          className="md:col-span-2"
        >
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            rows={3}
            placeholder="Enter the full address"
            className={inputClass}
          />
        </FormField>

        <div className="flex justify-end gap-2 md:col-span-2">
          <Link
            to="/employees"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={saving || departments.length === 0}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving..." : isEdit ? "Update" : "Save"}
          </button>
        </div>
      </form>
    </div>
  );
}
