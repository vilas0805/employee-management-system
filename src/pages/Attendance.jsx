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

const nowTime = () => new Date().toTimeString().slice(0, 5);

const toMinutes = (t) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

const workedHours = (inTime, outTime) => {
  if (!outTime) return "-";
  const diff = Math.max(0, toMinutes(outTime) - toMinutes(inTime));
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
    try {
      if (showLoader) setLoading(true);
      setError("");
      const [empRes, attRes] = await Promise.all([
        getEmployees(admin.id),
        getAttendance(admin.id),
      ]);
      setEmployees(empRes.data);
      setRecords(attRes.data);
    } catch {
      setError("Could not load data. Is `npm run server` running?");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const activeEmployees = employees.filter((e) => e.status === "active");
  const todayRecords = records.filter((r) => r.date === today);
  const getTodayRecord = (empId) =>
    todayRecords.find((r) => r.employeeId === empId);

  const checkedInCount = todayRecords.length;
  const checkedOutCount = todayRecords.filter((r) => r.checkOut).length;
  const notYetCount = activeEmployees.filter((e) => !getTodayRecord(e.id)).length;

  const handleCheckIn = async (emp) => {
    try {
      setBusyId(emp.id);
      const res = await getAttendanceByEmployeeAndDate(emp.id, today);
      if (res.data.length > 0) {
        toast.error(`${emp.name} has already checked in today`);
        await loadData(false);
        return;
      }
      await apiCheckIn(admin.id, {
        employeeId: emp.id,
        date: today,
        checkIn: nowTime(),
        checkOut: null,
      });
      toast.success(`${emp.name} checked in`);
      await loadData(false);
    } catch {
      toast.error("Could not check in. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const handleCheckOut = async (emp, record) => {
    try {
      setBusyId(emp.id);
      await apiCheckOut(record.id, { checkOut: nowTime() });
      toast.success(`${emp.name} checked out`);
      await loadData(false);
    } catch {
      toast.error("Could not check out. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const getEmployeeName = (empId) =>
    employees.find((e) => e.id === empId)?.name ?? "Deleted employee";

  const filteredRecords = useMemo(() => {
    return records
      .filter((r) => {
        const matchesDate = dateFilter === "" || r.date === dateFilter;
        const matchesEmployee =
          employeeFilter === "" || String(r.employeeId) === employeeFilter;
        return matchesDate && matchesEmployee;
      })
      .sort((a, b) =>
        a.date === b.date
          ? b.checkIn.localeCompare(a.checkIn)
          : b.date.localeCompare(a.date)
      );
  }, [records, dateFilter, employeeFilter]);

  const hasFilters = dateFilter || employeeFilter;

  if (loading) return <p className="text-slate-500">Loading...</p>;

  if (error)
    return (
      <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600">
        <p>{error}</p>
        <button onClick={() => loadData()} className="mt-2 font-medium underline">
          Try again
        </button>
      </div>
    );

  return (
    <div>
      <h2 className="mb-4 text-2xl font-bold text-slate-800">Attendance</h2>

      <div className="mb-8">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-semibold text-slate-700">
            Today's Attendance ({today})
          </h3>
          <p className="text-sm text-slate-500">
            Checked in: {checkedInCount} | Checked out: {checkedOutCount} | Not
            in yet: {notYetCount}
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
                  if (rec && !rec.checkOut) {
                    statusText = "Working";
                    statusClass = "bg-green-100 text-green-700";
                  } else if (rec && rec.checkOut) {
                    statusText = "Left";
                    statusClass = "bg-blue-100 text-blue-700";
                  }

                  return (
                    <tr key={emp.id} className="border-t">
                      <td className="px-4 py-3">{emp.empCode}</td>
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
                      <td className="px-4 py-3">{rec?.checkIn ?? "-"}</td>
                      <td className="px-4 py-3">{rec?.checkOut ?? "-"}</td>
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
                        {rec && !rec.checkOut && (
                          <button
                            onClick={() => handleCheckOut(emp, rec)}
                            disabled={busy}
                            className="rounded bg-orange-500 px-3 py-1 text-white hover:bg-orange-600 disabled:opacity-60"
                          >
                            {busy ? "Please wait..." : "Check-out"}
                          </button>
                        )}
                        {rec && rec.checkOut && (
                          <span className="text-xs text-slate-400">Done</span>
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
                    <td className="px-4 py-3">{r.date}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {getEmployeeName(r.employeeId)}
                    </td>
                    <td className="px-4 py-3">{r.checkIn}</td>
                    <td className="px-4 py-3">{r.checkOut ?? "-"}</td>
                    <td className="px-4 py-3">
                      {workedHours(r.checkIn, r.checkOut)}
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
