export default function StatCard({ title, value, color = "blue" }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
    purple: "bg-purple-50 text-purple-600",
  };

  return (
    <div className="rounded-xl bg-white p-5 shadow">
      <p className="text-sm text-slate-500">{title}</p>
      <p
        className={`mt-2 inline-block rounded-lg px-3 py-1 text-3xl font-bold ${colors[color]}`}
      >
        {value}
      </p>
    </div>
  );
}
