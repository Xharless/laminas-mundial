import { useState, useEffect } from "react";
import type { ViewTab } from "./types";
import { siteConfig } from "./config";
import AlbumSidebar from "./components/AlbumSidebar";
import ColeccionPage from "./pages/ColeccionPage";
import EstadisticasPage from "./pages/EstadisticasPage";
import IntercambiosPage from "./pages/IntercambiosPage";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import { useAuth } from "./hooks/useAuth";
import { Routes, Route } from "react-router";

function AlbumApp() {
  const { isAuthenticated, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<ViewTab>("collection");

  useEffect(() => {
    document.title = siteConfig.title;
    document.documentElement.lang = siteConfig.language;
    let metaDescription = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.name = "description";
      document.head.appendChild(metaDescription);
    }
    metaDescription.content = siteConfig.description;
  }, []);

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex items-center justify-center field-bg">
        <div className="text-center">
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            className="mx-auto mb-4 text-[var(--accent-green)] animate-spin"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="none"
              strokeDasharray="40 20"
            />
          </svg>
          <p className="text-sm text-[var(--text-muted)]">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login />;
  }

  return (
    <div className="h-screen flex field-bg overflow-hidden">
      {/* Sidebar */}
      <AlbumSidebar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content */}
      <main className="flex-1 ml-64 overflow-y-auto">
        {activeTab === "collection" && <ColeccionPage />}
        {activeTab === "stats" && <EstadisticasPage />}
        {activeTab === "trades" && <IntercambiosPage />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<AlbumApp />} />
      <Route path="/login" element={<Login />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
