
function AdminStatCard({
  title,
  value,
  description,
  icon: Icon,
  color = "green",
}) {
  const colorClasses = {
    green: "bg-primary/10 text-primary",
    emerald: "bg-emerald-50 text-emerald-600",
    amber: "bg-amber-50 text-amber-600",
    blue: "bg-blue-50 text-blue-600",
  };

  return (
    <article className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md motion-reduce:transform-none">

      <div
        className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${
          colorClasses[color] ||
          colorClasses.green
        }`}
      >
        <Icon size={23} />
      </div>

      <p className="text-sm font-medium text-muted">
        {title}
      </p>

      <p className="mt-2 text-3xl font-semibold tabular-nums text-primary">
        {Number(value ?? 0).toLocaleString()}
      </p>

      <p className="mt-3 text-xs leading-relaxed text-muted">
        {description}
      </p>

    </article>
  );
}

export default AdminStatCard;
