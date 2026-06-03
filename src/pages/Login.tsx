import { siteConfig } from "@/config";

function getOAuthUrl() {
  const kimiAuthUrl = import.meta.env.VITE_KIMI_AUTH_URL;
  const appID = import.meta.env.VITE_APP_ID;
  const redirectUri = `${window.location.origin}/api/oauth/callback`;
  const state = btoa(redirectUri);

  const url = new URL(`${kimiAuthUrl}/api/oauth/authorize`);
  url.searchParams.set("client_id", appID);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "profile");
  url.searchParams.set("state", state);

  return url.toString();
}

export default function Login() {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center field-bg relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full bg-[var(--accent-green)]/5 blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full bg-[var(--accent-gold)]/5 blur-3xl" />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 px-4">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <svg
            width="56"
            height="56"
            viewBox="0 0 24 24"
            fill="none"
            className="text-[var(--accent-green)]"
          >
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="1.5"
              fill="none"
            />
            <path
              d="M12 2C6.48 2 2 6.48 2 12"
              stroke="var(--accent-gold)"
              strokeWidth="1.5"
              fill="none"
            />
            <circle
              cx="12"
              cy="12"
              r="3"
              stroke="currentColor"
              strokeWidth="1"
              fill="none"
            />
            <path
              d="M12 9V2M12 22v-7M9 12H2m20 0h-7"
              stroke="currentColor"
              strokeWidth="0.8"
              opacity="0.4"
            />
          </svg>
          <div className="text-center">
            <h1 className="text-2xl font-semibold text-[var(--text-primary)] tracking-tight">
              {siteConfig.title}
            </h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              {siteConfig.description}
            </p>
          </div>
        </div>

        {/* Login Card */}
        <div className="surface-card w-full max-w-sm text-center">
          <p className="text-sm text-[var(--text-secondary)] mb-5">
            Inicia sesión para gestionar tu colección de láminas
          </p>
          <button
            onClick={() => {
              window.location.href = getOAuthUrl();
            }}
            className="w-full px-6 py-2.5 text-sm rounded-lg bg-[var(--accent-green)] text-[#0A1A12] font-medium hover:bg-[var(--accent-green-light)] transition-colors"
          >
            Iniciar sesión
          </button>
          <p className="text-xs text-[var(--text-muted)] mt-4">
            Al iniciar sesión, aceptas nuestros términos de servicio
          </p>
        </div>

        {/* Features preview */}
        <div className="flex flex-wrap justify-center gap-4 text-xs text-[var(--text-muted)]">
          <span className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-green)]" />
            670+ láminas
          </span>
          <span className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-gold)]" />
            32 equipos
          </span>
          <span className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-[var(--accent-green)]" />
            Intercambios
          </span>
        </div>
      </div>
    </div>
  );
}
