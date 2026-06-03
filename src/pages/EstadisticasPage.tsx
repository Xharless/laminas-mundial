import { trpc } from "@/providers/trpc";
import { CATEGORY_NAMES } from "@/config";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

export default function EstadisticasPage() {
  const { data: stats, isLoading } = trpc.sticker.getStats.useQuery();

  if (isLoading || !stats) {
    return (
      <div className="page-fade p-6 lg:p-8">
        <h1 className="text-2xl font-semibold text-[var(--text-primary)] mb-6">
          Estadísticas
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="skeleton h-80 rounded-xl" />
          <div className="skeleton h-80 rounded-xl" />
          <div className="skeleton h-64 rounded-xl md:col-span-2" />
        </div>
      </div>
    );
  }

  // Pie chart data
  const pieData = [
    { name: "Conseguidas", value: stats.owned, color: "#2D9E4F" },
    { name: "Faltantes", value: stats.missing, color: "#2A2A2A" },
    { name: "Repetidas", value: stats.duplicates, color: "#D4A843" },
  ];

  // Bar chart data - top categories by completion
  const barData = stats.byCategory
    .map((cat) => ({
      name: CATEGORY_NAMES[cat.name] || cat.name,
      code: cat.name,
      owned: cat.owned + cat.duplicates,
      missing: cat.missing,
      total: cat.total,
      pct: cat.total > 0 ? Math.round(((cat.owned + cat.duplicates) / cat.total) * 100) : 0,
    }))
    .sort((a, b) => b.pct - a.pct);

  // Summary cards data
  const summaryCards = [
    {
      label: "Total Láminas",
      value: stats.total,
      color: "var(--text-primary)",
    },
    {
      label: "Conseguidas",
      value: stats.owned,
      color: "var(--accent-green-light)",
    },
    {
      label: "Repetidas",
      value: stats.duplicates,
      color: "var(--accent-gold-light)",
    },
    {
      label: "Faltantes",
      value: stats.missing,
      color: "var(--text-secondary)",
    },
  ];

  return (
    <div className="page-fade p-6 lg:p-8">
      <h1 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight mb-6">
        Estadísticas
      </h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {summaryCards.map((card) => (
          <div key={card.label} className="surface-card">
            <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1">
              {card.label}
            </p>
            <p
              className="text-2xl font-bold"
              style={{ color: card.color }}
            >
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {/* Progress Ring + Bar Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {/* Progress Ring */}
        <div className="surface-card flex flex-col items-center justify-center">
          <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-4 self-start">
            Progreso Total
          </h3>
          <div className="relative w-56 h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={85}
                  outerRadius={100}
                  startAngle={90}
                  endAngle={-270}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-[var(--accent-green-light)]">
                {stats.percentage}%
              </span>
              <span className="text-xs text-[var(--text-muted)] mt-1">
                {stats.owned} de {stats.total}
              </span>
            </div>
          </div>
          <div className="flex gap-4 mt-2">
            {pieData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5">
                <div
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: d.color }}
                />
                <span className="text-xs text-[var(--text-secondary)]">{d.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="surface-card">
          <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-4">
            Completitud por Equipo
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={barData}
                layout="vertical"
                margin={{ top: 0, right: 10, left: 0, bottom: 0 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(30, 68, 50, 0.3)"
                  horizontal={false}
                />
                <XAxis
                  type="number"
                  domain={[0, 20]}
                  tick={{ fill: "#4A6B5C", fontSize: 11 }}
                  axisLine={{ stroke: "#1E4432" }}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="code"
                  tick={{ fill: "#8BA89A", fontSize: 10 }}
                  axisLine={{ stroke: "#1E4432" }}
                  tickLine={false}
                  width={35}
                />
                <Tooltip
                  contentStyle={{
                    background: "#11291C",
                    border: "1px solid #1E4432",
                    borderRadius: "8px",
                    color: "#E8ECE9",
                    fontSize: "12px",
                  }}
                  formatter={(value: number) => [`${value} láminas`, ""]}
                  labelFormatter={(label: string) =>
                    CATEGORY_NAMES[label] || label
                  }
                />
                <Bar
                  dataKey="owned"
                  fill="#2D9E4F"
                  radius={[0, 4, 4, 0]}
                  barSize={14}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Category Detail Table */}
      <div className="surface-card overflow-x-auto">
        <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-4">
          Detalle por Categoría
        </h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-xs text-[var(--text-muted)] uppercase tracking-wider border-b border-[var(--border-subtle)]">
              <th className="text-left py-2 px-3">Categoría</th>
              <th className="text-center py-2 px-3">Total</th>
              <th className="text-center py-2 px-3">Conseguidas</th>
              <th className="text-center py-2 px-3">Repetidas</th>
              <th className="text-center py-2 px-3">Faltantes</th>
              <th className="text-center py-2 px-3">%</th>
            </tr>
          </thead>
          <tbody>
            {barData.map((cat) => (
              <tr
                key={cat.code}
                className="border-b border-[var(--border-subtle)]/50 hover:bg-[var(--surface-tertiary)]/50 transition-colors"
              >
                <td className="py-2.5 px-3 text-[var(--text-primary)] font-medium">
                  {cat.name}
                </td>
                <td className="text-center py-2.5 px-3 text-[var(--text-secondary)]">
                  {cat.total}
                </td>
                <td className="text-center py-2.5 px-3 text-[var(--accent-green-light)]">
                  {cat.owned}
                </td>
                <td className="text-center py-2.5 px-3 text-[var(--accent-gold-light)]">
                  {stats.byCategory.find((c) => c.name === cat.code)?.duplicates || 0}
                </td>
                <td className="text-center py-2.5 px-3 text-[var(--text-secondary)]">
                  {cat.missing}
                </td>
                <td className="text-center py-2.5 px-3">
                  <span
                    className={`text-xs font-semibold ${
                      cat.pct >= 80
                        ? "text-[var(--accent-green-light)]"
                        : cat.pct >= 50
                          ? "text-[var(--accent-gold-light)]"
                          : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {cat.pct}%
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Duplicates Section */}
      {stats.duplicates > 0 && (
        <div className="surface-card mt-6">
          <h3 className="text-sm font-medium text-[var(--text-secondary)] mb-3">
            Láminas Repetidas ({stats.duplicates})
          </h3>
          <div className="flex flex-wrap gap-2">
            {stats.duplicateDetails.map((dup) => (
              <span
                key={dup.id}
                className="px-2.5 py-1 text-xs font-mono rounded-md bg-[var(--status-dup-bg)] text-[var(--accent-gold-light)] border border-[var(--accent-gold)]/30"
              >
                {dup.number}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
