
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function AdminDestinationChart({ stats }) {
  const chartData = [
    {
      name: "Published",
      value: stats.published,
      color: "#436850",
    },
    {
      name: "Draft",
      value: stats.drafts,
      color: "#DDB892",
    },
  ];

  const total =
    stats.published + stats.drafts;

  const publishedPercentage =
    total > 0
      ? Math.round(
          (stats.published / total) * 100
        )
      : 0;

  return (
    <section className="min-w-0 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">

      <h2 className="font-heading text-xl font-semibold text-primary">
        Destination Overview
      </h2>

      <p className="mt-2 text-sm text-muted">
        Published and draft destination distribution
      </p>

      {total > 0 ? (
        <>

          <div className="relative mt-4 h-64 w-full min-w-0">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <PieChart>

                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={95}
                  paddingAngle={3}
                  stroke="none"
                  isAnimationActive={false}
                >

                  {chartData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.color}
                    />
                  ))}

                </Pie>

                <Tooltip />

              </PieChart>

            </ResponsiveContainer>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">

              <span className="text-3xl font-bold text-primary">
                {total}
              </span>

              <span className="text-xs text-muted">
                Destinations
              </span>

            </div>

          </div>

          <div className="space-y-4">

            {chartData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between"
              >

                <div className="flex items-center gap-3">

                  <span
                    className="h-3 w-3 rounded-full"
                    style={{
                      backgroundColor: item.color,
                    }}
                  />

                  <span className="text-sm text-muted">
                    {item.name}
                  </span>

                </div>

                <span className="font-semibold text-primary">
                  {item.value}
                </span>

              </div>
            ))}

          </div>

          <div className="mt-6 border-t border-gray-100 pt-5">

            <div className="mb-3 flex justify-between text-sm">

              <span className="text-muted">
                Publication rate
              </span>

              <span className="font-semibold text-primary">
                {publishedPercentage}%
              </span>

            </div>

            <div
              role="progressbar"
              aria-label="Destination publication rate"
              aria-valuenow={publishedPercentage}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-2 overflow-hidden rounded-full bg-gray-100"
            >

              <div
                className="h-full rounded-full bg-secondary"
                style={{
                  width: `${publishedPercentage}%`,
                }}
              />

            </div>

          </div>

        </>
      ) : (
        <div className="flex h-64 items-center justify-center text-sm text-muted">
          No destination data available.
        </div>
      )}

    </section>
  );
}

export default AdminDestinationChart;
