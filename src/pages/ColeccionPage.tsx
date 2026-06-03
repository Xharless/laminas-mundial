import { useState, useMemo, useCallback } from "react";
import { Search } from "lucide-react";
import { trpc } from "@/providers/trpc";
import { CATEGORY_NAMES, CATEGORY_ORDER } from "@/config";
import type { StickerStatus } from "@/types";

export default function ColeccionPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StickerStatus | "all">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [pulsingId, setPulsingId] = useState<number | null>(null);

  const utils = trpc.useUtils();
  const { data: stickers, isLoading } = trpc.sticker.list.useQuery({
    search: search || undefined,
    status: statusFilter !== "all" ? statusFilter : undefined,
  });
  const { data: categories } = trpc.sticker.getCategories.useQuery();

  const cycleMutation = trpc.sticker.cycleStatus.useMutation({
    onSuccess: () => {
      utils.sticker.list.invalidate();
      utils.sticker.getStats.invalidate();
    },
  });

  const handleStickerClick = useCallback(
    (stickerId: number) => {
      setPulsingId(stickerId);
      cycleMutation.mutate({ stickerId });
      setTimeout(() => setPulsingId(null), 200);
    },
    [cycleMutation]
  );

  // Group stickers by category
  const groupedStickers = useMemo(() => {
    if (!stickers) return [];

    const filtered =
      categoryFilter !== "all"
        ? stickers.filter((s) => s.category === categoryFilter)
        : stickers;

    const grouped = new Map<string, typeof stickers>();
    for (const s of filtered) {
      if (!grouped.has(s.category)) grouped.set(s.category, []);
      grouped.get(s.category)!.push(s);
    }

    // Sort categories by predefined order
    const sortedEntries = Array.from(grouped.entries()).sort((a, b) => {
      const idxA = CATEGORY_ORDER.indexOf(a[0]);
      const idxB = CATEGORY_ORDER.indexOf(b[0]);
      if (idxA === -1 && idxB === -1) return a[0].localeCompare(b[0]);
      if (idxA === -1) return 1;
      if (idxB === -1) return -1;
      return idxA - idxB;
    });

    return sortedEntries;
  }, [stickers, categoryFilter]);

  const statusFilters: { value: StickerStatus | "all"; label: string }[] = [
    { value: "all", label: "Todas" },
    { value: "missing", label: "Faltantes" },
    { value: "owned", label: "Conseguidas" },
    { value: "duplicate", label: "Repetidas" },
  ];

  if (isLoading) {
    return (
      <div className="page-fade p-8">
        <div className="skeleton h-8 w-48 mb-6" />
        <div className="skeleton h-10 w-full max-w-md mb-4" />
        <div className="grid grid-cols-8 sm:grid-cols-12 md:grid-cols-16 lg:grid-cols-20 gap-1 mt-6">
          {Array.from({ length: 40 }).map((_, i) => (
            <div key={i} className="skeleton h-12 w-12 rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-fade p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-6">
        <h1 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
          Mi Colección
        </h1>

        {/* Search */}
        <div className="relative flex-1 max-w-sm">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar lámina (ej: BRA 10)..."
            className="w-full pl-9 pr-4 py-2 text-sm rounded-lg bg-[var(--surface-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-green)] focus:ring-1 focus:ring-[var(--ring-focus)] transition-colors"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] text-xs"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Status Filters */}
      <div className="flex flex-wrap gap-2 mb-4">
        {statusFilters.map((f) => (
          <button
            key={f.value}
            onClick={() => setStatusFilter(f.value)}
            className={`filter-pill ${statusFilter === f.value ? "active" : ""}`}
          >
            {f.label}
          </button>
        ))}

        <div className="w-px h-6 bg-[var(--border-subtle)] mx-1" />

        {/* Category filter */}
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-1.5 text-xs rounded-full bg-[var(--surface-secondary)] border border-[var(--border-subtle)] text-[var(--text-secondary)] focus:outline-none focus:border-[var(--accent-green)] cursor-pointer"
        >
          <option value="all">Todas las categorías</option>
          {(categories || []).map((cat) => (
            <option key={cat} value={cat}>
              {CATEGORY_NAMES[cat] || cat}
            </option>
          ))}
        </select>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-6 text-xs text-[var(--text-secondary)]">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-[var(--surface-tertiary)] border border-[var(--border-subtle)]" />
          <span>Faltante</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-[var(--status-owned-bg)] border border-[var(--accent-green)]" />
          <span>Conseguida</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded bg-[var(--status-dup-bg)] border border-[var(--accent-gold)]" />
          <span>Repetida</span>
        </div>
        <div className="ml-auto text-[var(--text-muted)]">
          Click para cambiar estado
        </div>
      </div>

      {/* Sticker Grid by Category */}
      <div className="space-y-8">
        {groupedStickers.map(([category, items]) => (
          <div key={category}>
            <h2 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3 sticky top-0 py-2 bg-[var(--canvas)]/95 backdrop-blur-sm z-10">
              {CATEGORY_NAMES[category] || category}
              <span className="ml-2 text-xs font-normal text-[var(--text-muted)]">
                ({items.length} láminas)
              </span>
            </h2>
            <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 xl:grid-cols-16 gap-1">
              {items.map((sticker) => (
                <button
                  key={sticker.id}
                  onClick={() => handleStickerClick(sticker.id)}
                  title={`${sticker.number} - ${sticker.subcategory || ""}`}
                  className={`sticker-cell ${sticker.status} ${pulsingId === sticker.id ? "sticker-pulse" : ""}`}
                >
                  {sticker.number.split(" ")[1] || sticker.number}
                </button>
              ))}
            </div>
          </div>
        ))}

        {groupedStickers.length === 0 && (
          <div className="text-center py-20">
            <p className="text-[var(--text-muted)] text-sm">
              No se encontraron láminas con los filtros seleccionados
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
