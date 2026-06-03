import { authRouter } from "./auth-router";
import { stickerRouter } from "./sticker-router";
import { tradeRouter } from "./trade-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  sticker: stickerRouter,
  trade: tradeRouter,
});

export type AppRouter = typeof appRouter;
