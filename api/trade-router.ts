import { z } from "zod";
import { eq, and, desc, sql } from "drizzle-orm";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { trades, users } from "@db/schema";

export const tradeRouter = createRouter({
  listOpen: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    const userId = ctx.user.id;

    const openTrades = await db
      .select({
        id: trades.id,
        offeredBy: trades.offeredBy,
        offerStickers: trades.offerStickers,
        requestStickers: trades.requestStickers,
        status: trades.status,
        message: trades.message,
        createdAt: trades.createdAt,
        traderName: users.name,
      })
      .from(trades)
      .innerJoin(users, eq(users.id, trades.offeredBy))
      .where(
        and(
          eq(trades.status, "open"),
          sql`${trades.offeredBy} != ${userId}`
        )
      )
      .orderBy(desc(trades.createdAt));

    return openTrades;
  }),

  listMine: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    const userId = ctx.user.id;

    const myTrades = await db
      .select()
      .from(trades)
      .where(
        and(
          eq(trades.offeredBy, userId),
          eq(trades.status, "open")
        )
      )
      .orderBy(desc(trades.createdAt));

    return myTrades;
  }),

  create: authedQuery
    .input(
      z.object({
        offerStickers: z.array(z.number()),
        requestStickers: z.array(z.number()),
        message: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const userId = ctx.user.id;

      await db.insert(trades).values({
        offeredBy: userId,
        offerStickers: input.offerStickers,
        requestStickers: input.requestStickers,
        message: input.message ?? "",
        status: "open",
      });

      return { success: true };
    }),

  accept: authedQuery
    .input(z.object({ tradeId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const userId = ctx.user.id;

      await db
        .update(trades)
        .set({
          status: "accepted",
          requestedBy: userId,
        })
        .where(eq(trades.id, input.tradeId));

      return { success: true };
    }),

  cancel: authedQuery
    .input(z.object({ tradeId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const userId = ctx.user.id;

      await db
        .update(trades)
        .set({ status: "cancelled" })
        .where(
          and(
            eq(trades.id, input.tradeId),
            eq(trades.offeredBy, userId)
          )
        );

      return { success: true };
    }),
});
