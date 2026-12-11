
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  getDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment,
} from "../api/departmentApi";
import { getEmployees } from "../api/employeeApi";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import { useAuth } from "../context/AuthContext";

export default function Departments() {
  const { admin } = useAuth();

  const [departments, setDepartments] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [saving, setSaving] = useState(false);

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

      const [depRes, empRes] = await Promise.all([
        getDepartments(admin.id),
        getEmployees(admin.id),
      ]);

      if (depRes.error) throw depRes.error;
      if (empRes.error) throw empRes.error;

      setDepartments(depRes.data || []);
      setEmployees(empRes.data || []);
    } catch (err) {
      console.error("Department loading error:", err);
      setError(err.message || "Could not load departments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [admin?.id]);

  const countEmployees = (depId) =>
    employees.filter(
      (e) => String(e.department_id) === String(depId)
    ).length;

  const openAdd = () => {
    setEditing(null);
    setName("");
    setNameError("");
    setShowForm(true);
  };

  const openEdit = (dep) => {
    setEditing(dep);
    setName(dep.name);
    setNameError("");
    setShowForm(true);
  };

  const closeForm = () => setShowForm(false);

  const validate = () => {
    const trimmed = name.trim();

    if (!trimmed) return "Department name is required";
    if (trimmed.length < 2) return "Name must be at least 2 characters";

    const duplicate = departments.some(
      (d) =>
        d.name.toLowerCase() === trimmed.toLowerCase() &&
        d.id !== editing?.id
    );

    if (duplicate) return "This department already exists";

    return "";
  };

  const handleSave = async (e) => {
    e.preventDefault();

    const message = validate();
    setNameError(message);

    if (message) return;

    try {
      if (!admin?.id) {
        toast.error("Please login again.");
        return;
      }

      setSaving(true);

      let result;

      if (editing) {
        result = await updateDepartment(admin.id, editing.id, {
          name: name.trim(),
        });
      } else {
        result = await addDepartment(admin.id, {
          name: name.trim(),
        });
      }

      if (result.error) throw result.error;

      toast.success(
        editing
          ? "Department updated successfully"
          : "Department added successfully"
      );

      closeForm();
      await loadData();
    } catch (err) {
      console.error("Department save error:", err);
      toast.error(err.message || "Could not save department.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = (dep) => {
    const count = countEmployees(dep.id);

    if (count > 0) {
      toast.error(
        `${dep.name} still has ${count} employee(s). Move them to another department first.`
      );
      return;
    }

    setToDelete(dep);
  };

  const confirmDelete = async () => {
    if (!toDelete || !admin?.id) return;

    try {
      setDeleting(true);

      const result = await deleteDepartment(toDelete.id, admin.id);

      if (result.error) throw result.error;

      toast.success("Department deleted successfully");
      setToDelete(null);

      await loadData();
    } catch (err) {
      console.error("Department delete error:", err);
      toast.error(err.message || "Could not delete the department.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">
          Departments
        </h2>

        <button
          onClick={openAdd}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Add Department
        </button>
      </div>

      {loading && (
        <p className="text-slate-500">Loading...</p>
      )}

      {!loading && error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
          <p>{error}</p>
          <button
            onClick={loadData}
            className="mt-2 font-medium underline"
          >
            Try again
          </button>
        </div>
      )}

      {!loading && !error && departments.length === 0 && (
        <p className="rounded-lg bg-white p-6 text-center text-slate-500 shadow">
          No departments yet. Click "Add Department" to create one.
        </p>
      )}

      {!loading && !error && departments.length > 0 && (
        <div className="overflow-x-auto rounded-xl bg-white shadow">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Employees</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {departments.map((dep, index) => (
                <tr key={dep.id} className="border-t">
                  <td className="px-4 py-3">
                    {index + 1}
                  </td>

                  <td className="px-4 py-3 font-medium text-slate-800">
                    {dep.name}
                  </td>

                  <td className="px-4 py-3">
                    {countEmployees(dep.id)}
                  </td>

                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => openEdit(dep)}
                      className="mr-2 rounded border border-blue-200 px-3 py-1 text-blue-600 hover:bg-blue-50"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDeleteClick(dep)}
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

      {showForm && (
        <Modal
          title={editing ? "Edit Department" : "Add Department"}
          onClose={closeForm}
        >
          <form onSubmit={handleSave} autoComplete="off">
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Department name
            </label>

            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setNameError("");
              }}
              placeholder="e.g. Marketing"
              autoComplete="off"
              autoFocus
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />

            {nameError && (
              <p className="mt-1 text-xs text-red-500">
                {nameError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={closeForm}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete department?"
          message={`"${toDelete.name}" will be deleted permanently.`}
          loading={deleting}
          onConfirm={confirmDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
