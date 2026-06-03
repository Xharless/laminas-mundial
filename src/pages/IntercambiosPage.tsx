import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Repeat, Plus, X, MessageSquare } from "lucide-react";

export default function IntercambiosPage() {
  const [selectedDuplicates, setSelectedDuplicates] = useState<number[]>([]);
  const [requestInput, setRequestInput] = useState("");
  const [message, setMessage] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);

  const utils = trpc.useUtils();

  const { data: stats } = trpc.sticker.getStats.useQuery();
  const { data: myTrades } = trpc.trade.listMine.useQuery();
  const { data: openTrades } = trpc.trade.listOpen.useQuery();

  const createTrade = trpc.trade.create.useMutation({
    onSuccess: () => {
      utils.trade.listMine.invalidate();
      setSelectedDuplicates([]);
      setRequestInput("");
      setMessage("");
      setShowCreateForm(false);
    },
  });

  const cancelTrade = trpc.trade.cancel.useMutation({
    onSuccess: () => {
      utils.trade.listMine.invalidate();
    },
  });

  const acceptTrade = trpc.trade.accept.useMutation({
    onSuccess: () => {
      utils.trade.listOpen.invalidate();
    },
  });

  const handleToggleDuplicate = (id: number) => {
    setSelectedDuplicates((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleCreateTrade = () => {
    if (selectedDuplicates.length === 0) return;
    const requestStickers = requestInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    createTrade.mutate({
      offerStickers: selectedDuplicates,
      requestStickers: requestStickers.map(Number).filter(Boolean),
      message: message || undefined,
    });
  };

  const duplicateDetails = stats?.duplicateDetails || [];

  return (
    <div className="page-fade p-6 lg:p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
          Intercambios
        </h1>
        {duplicateDetails.length > 0 && (
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-[var(--accent-green)] text-[#0A1A12] font-medium hover:bg-[var(--accent-green-light)] transition-colors"
          >
            {showCreateForm ? <X size={16} /> : <Plus size={16} />}
            {showCreateForm ? "Cancelar" : "Nueva Oferta"}
          </button>
        )}
      </div>

      {/* Create Trade Form */}
      {showCreateForm && (
        <div className="surface-card mb-6">
          <h3 className="text-sm font-medium text-[var(--text-primary)] mb-4">
            Crear Oferta de Intercambio
          </h3>

          {/* My Duplicates */}
          <div className="mb-4">
            <p className="text-xs text-[var(--text-secondary)] mb-2">
              Selecciona las láminas que ofreces:
            </p>
            <div className="flex flex-wrap gap-2">
              {duplicateDetails.map((dup) => {
                const selected = selectedDuplicates.includes(dup.id);
                return (
                  <button
                    key={dup.id}
                    onClick={() => handleToggleDuplicate(dup.id)}
                    className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-all ${
                      selected
                        ? "bg-[var(--accent-green)]/20 border-[var(--accent-green)] text-[var(--accent-green-light)]"
                        : "bg-[var(--surface-tertiary)] border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--border-active)]"
                    }`}
                  >
                    {dup.number}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Request Input */}
          <div className="mb-4">
            <label className="text-xs text-[var(--text-secondary)] mb-1 block">
              Números que buscas (separados por coma):
            </label>
            <input
              type="text"
              value={requestInput}
              onChange={(e) => setRequestInput(e.target.value)}
              placeholder="ej: 1, 2, 3"
              className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--surface-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-green)] transition-colors"
            />
          </div>

          {/* Message */}
          <div className="mb-4">
            <label className="text-xs text-[var(--text-secondary)] mb-1 block">
              Mensaje (opcional):
            </label>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Escríbele un mensaje al interesado..."
              className="w-full px-3 py-2 text-sm rounded-lg bg-[var(--surface-secondary)] border border-[var(--border-subtle)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent-green)] transition-colors"
            />
          </div>

          <button
            onClick={handleCreateTrade}
            disabled={selectedDuplicates.length === 0}
            className="px-4 py-2 text-sm rounded-lg bg-[var(--accent-green)] text-[#0A1A12] font-medium hover:bg-[var(--accent-green-light)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Publicar Oferta
          </button>
        </div>
      )}

      {/* My Active Trades */}
      {myTrades && myTrades.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-medium text-[var(--text-secondary)] uppercase tracking-wider mb-3">
            Mis Ofertas Activas
          </h2>
          <div className="space-y-3">
            {myTrades.map((trade) => (
              <div key={trade.id} className="surface-card">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[var(--accent-green)]/20 flex items-center justify-center">
                      <Repeat size={14} className="text-[var(--accent-green-light)]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        Ofreces: {(trade.offerStickers || []).length} láminas
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        Buscas: {(trade.requestStickers || []).length} láminas
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => cancelTrade.mutate({ tradeId: trade.id })}
                    className="px-3 py-1.5 text-xs rounded-md border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-red-500 hover:text-red-400 transition-colors"
                  >
                    Cancelar
                  </button>
                </div>
                {trade.message && (
                  <p className="mt-2 text-xs text-[var(--text-muted)] flex items-center gap-1">
                    <MessageSquare size={12} />
                    {trade.message}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Available Trades */}
      <div>
        <h2 className="text-sm font-medium text-[var(--text-secondary)] uppercase tracking-wider mb-3">
          Ofertas Disponibles
        </h2>

        {!openTrades || openTrades.length === 0 ? (
          <div className="surface-card text-center py-12">
            <Repeat
              size={40}
              className="mx-auto mb-3 text-[var(--text-muted)] opacity-30"
            />
            <p className="text-sm text-[var(--text-muted)]">
              No hay ofertas de intercambio disponibles
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Sé el primero en publicar una oferta
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {openTrades.map((trade) => (
              <div key={trade.id} className="surface-card">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[var(--accent-gold)]/20 flex items-center justify-center text-sm font-semibold text-[var(--accent-gold-light)]">
                      {(trade.traderName || "U").charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[var(--text-primary)]">
                        {trade.traderName || "Usuario"}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">
                        Ofrece:{" "}
                        <span className="text-[var(--accent-gold-light)]">
                          {(trade.offerStickers || []).length} láminas
                        </span>{" "}
                        &middot; Busca:{" "}
                        <span className="text-[var(--accent-green-light)]">
                          {(trade.requestStickers || []).length} láminas
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => acceptTrade.mutate({ tradeId: trade.id })}
                    className="px-3 py-1.5 text-xs rounded-md bg-[var(--accent-green)]/20 text-[var(--accent-green-light)] border border-[var(--accent-green)]/30 hover:bg-[var(--accent-green)]/30 transition-colors"
                  >
                    Contactar
                  </button>
                </div>
                {trade.message && (
                  <p className="mt-2 text-xs text-[var(--text-muted)] flex items-center gap-1">
                    <MessageSquare size={12} />
                    {trade.message}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
