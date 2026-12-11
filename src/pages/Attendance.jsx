
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { getEmployees } from "../api/employeeApi";
import {
  getAttendance,
  getAttendanceByEmployeeAndDate,
  checkIn as apiCheckIn,
  checkOut as apiCheckOut,
} from "../api/attendanceApi";
import { getToday } from "../utils/validators";
import { useAuth } from "../context/AuthContext";

// Complete date and time for Supabase timestamp columns
const nowDateTime = () => new Date().toISOString();

// Convert saved timestamp into readable local time
const formatTime = (value) => {
  if (!value) return "-";

  return new Date(value).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
};

// Calculate hours between two timestamps
const workedHours = (inTime, outTime) => {
  if (!inTime || !outTime) return "-";

  const start = new Date(inTime).getTime();
  const end = new Date(outTime).getTime();

  const diff = Math.max(0, Math.floor((end - start) / 60000));

  return `${Math.floor(diff / 60)}h ${diff % 60}m`;
};

const filterClass =
  "rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500";

export default function Attendance() {
  const { admin } = useAuth();

  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const [dateFilter, setDateFilter] = useState("");
  const [employeeFilter, setEmployeeFilter] = useState("");

  const today = getToday();

  const loadData = async (showLoader = true) => {
    if (!admin?.id) return;

    try {
      if (showLoader) setLoading(true);
      setError("");

      const [empRes, attRes] = await Promise.all([
        getEmployees(admin.id),
        getAttendance(admin.id),
      ]);

      if (empRes.error) throw empRes.error;
      if (attRes.error) throw attRes.error;

      setEmployees(empRes.data || []);
      setRecords(attRes.data || []);
    } catch (err) {
      console.error("Attendance loading error:", err);
      setError("Could not load employee or attendance data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (admin?.id) {
      loadData();
    }
  }, [admin?.id]);

  const activeEmployees = employees.filter(
    (e) => e.status === "active"
  );

  const todayRecords = records.filter(
    (r) => r.attendance_date === today
  );

  const getTodayRecord = (empId) =>
    todayRecords.find(
      (r) => String(r.employee_id) === String(empId)
    );

  const checkedInCount = todayRecords.length;

  const checkedOutCount = todayRecords.filter(
    (r) => r.check_out
  ).length;

  const notYetCount = activeEmployees.filter(
    (e) => !getTodayRecord(e.id)
  ).length;

  const handleCheckIn = async (emp) => {
    try {
      setBusyId(emp.id);

      const res = await getAttendanceByEmployeeAndDate(
        emp.id,
        today,
        admin.id
      );

      if (res.error) throw res.error;

      if (res.data) {
        toast.error(`${emp.name} has already checked in today`);
        await loadData(false);
        return;
      }

      const result = await apiCheckIn(admin.id, {
        employee_id: emp.id,
        attendance_date: today,
        check_in: nowDateTime(),
        check_out: null,
      });

      if (result.error) throw result.error;

      toast.success(`${emp.name} checked in successfully`);
      await loadData(false);
    } catch (err) {
      console.error("Check-in error:", err);
      toast.error("Could not check in. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const handleCheckOut = async (emp, record) => {
    try {
      setBusyId(emp.id);

      const result = await apiCheckOut(
        record.id,
        {
          check_out: nowDateTime(),
        },
        admin.id
      );

      if (result.error) throw result.error;

      toast.success(`${emp.name} checked out successfully`);
      await loadData(false);
    } catch (err) {
      console.error("Check-out error:", err);
      toast.error("Could not check out. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const getEmployeeName = (empId) =>
    employees.find(
      (e) => String(e.id) === String(empId)
    )?.name ?? "Deleted employee";

  const filteredRecords = useMemo(() => {
    return records
      .filter((r) => {
        const matchesDate =
          dateFilter === "" || r.attendance_date === dateFilter;

        const matchesEmployee =
          employeeFilter === "" ||
          String(r.employee_id) === employeeFilter;

        return matchesDate && matchesEmployee;
      })
      .sort((a, b) =>
        new Date(b.check_in).getTime() -
        new Date(a.check_in).getTime()
      );
  }, [records, dateFilter, employeeFilter]);

  const hasFilters = dateFilter || employeeFilter;

  if (loading) {
    return <p className="text-slate-500">Loading...</p>;
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
        <p>{error}</p>
        <button
          onClick={() => loadData()}
          className="mt-2 font-medium underline"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-4 text-2xl font-bold text-slate-800">
        Attendance
      </h2>

      <div className="mb-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-slate-700">
            Today's Attendance ({today})
          </h3>

          <p className="text-sm text-slate-500">
            Checked in: {checkedInCount} | Checked out: {checkedOutCount} |
            Not in yet: {notYetCount}
          </p>
        </div>

        {activeEmployees.length === 0 ? (
          <p className="rounded-lg bg-white p-6 text-center text-slate-500 shadow">
            There are no active employees.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Emp ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Check-in</th>
                  <th className="px-4 py-3">Check-out</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>

              <tbody>
                {activeEmployees.map((emp) => {
                  const rec = getTodayRecord(emp.id);
                  const busy = busyId === emp.id;

                  let statusText = "Not in";
                  let statusClass = "bg-slate-100 text-slate-600";

                  if (rec && !rec.check_out) {
                    statusText = "Working";
                    statusClass = "bg-green-100 text-green-700";
                  } else if (rec && rec.check_out) {
                    statusText = "Left";
                    statusClass = "bg-blue-100 text-blue-700";
                  }

                  return (
                    <tr key={emp.id} className="border-t">
                      <td className="px-4 py-3">{emp.employee_id}</td>

                      <td className="px-4 py-3 font-medium text-slate-800">
                        {emp.name}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass}`}
                        >
                          {statusText}
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        {formatTime(rec?.check_in)}
                      </td>

                      <td className="px-4 py-3">
                        {formatTime(rec?.check_out)}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        {!rec && (
                          <button
                            onClick={() => handleCheckIn(emp)}
                            disabled={busy}
                            className="rounded bg-green-600 px-3 py-1 text-white hover:bg-green-700 disabled:opacity-60"
                          >
                            {busy ? "Please wait..." : "Check-in"}
                          </button>
                        )}

                        {rec && !rec.check_out && (
                          <button
                            onClick={() => handleCheckOut(emp, rec)}
                            disabled={busy}
                            className="rounded bg-orange-500 px-3 py-1 text-white hover:bg-orange-600 disabled:opacity-60"
                          >
                            {busy ? "Please wait..." : "Check-out"}
                          </button>
                        )}

                        {rec && rec.check_out && (
                          <span className="text-xs text-slate-400">
                            Done
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-3 text-lg font-semibold text-slate-700">
          Attendance Records
        </h3>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className={filterClass}
          />

          <select
            value={employeeFilter}
            onChange={(e) => setEmployeeFilter(e.target.value)}
            className={filterClass}
          >
            <option value="">All Employees</option>
            {employees.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              onClick={() => {
                setDateFilter("");
                setEmployeeFilter("");
              }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50"
            >
              Clear
            </button>
          )}
        </div>

        <p className="mb-2 text-sm text-slate-500">
          Showing {filteredRecords.length} of {records.length} records
        </p>

        {filteredRecords.length === 0 ? (
          <p className="rounded-lg bg-white p-6 text-center text-slate-500 shadow">
            No attendance records found.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl bg-white shadow">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Employee</th>
                  <th className="px-4 py-3">Check-in</th>
                  <th className="px-4 py-3">Check-out</th>
                  <th className="px-4 py-3">Hours Worked</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((r) => (
                  <tr key={r.id} className="border-t">
                    <td className="px-4 py-3">{r.attendance_date}</td>

                    <td className="px-4 py-3 font-medium text-slate-800">
                      {getEmployeeName(r.employee_id)}
                    </td>

                    <td className="px-4 py-3">
                      {formatTime(r.check_in)}
                    </td>

                    <td className="px-4 py-3">
                      {formatTime(r.check_out)}
                    </td>

                    <td className="px-4 py-3">
                      {workedHours(r.check_in, r.check_out)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
