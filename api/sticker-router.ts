import { z } from "zod";
import { eq, and } from "drizzle-orm";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { stickers, userStickers } from "@db/schema";

export const stickerRouter = createRouter({
  list: authedQuery
    .input(
      z.object({
        category: z.string().optional(),
        status: z.enum(["missing", "owned", "duplicate"]).optional(),
        search: z.string().optional(),
      }).optional()
    )
    .query(async ({ ctx, input }) => {
      const db = getDb();
      const userId = ctx.user.id;

      // Get all stickers with user status
      const allStickers = await db
        .select({
          id: stickers.id,
          number: stickers.number,
          category: stickers.category,
          subcategory: stickers.subcategory,
          teamId: stickers.teamId,
          userStatus: userStickers.status,
          userStickerId: userStickers.id,
        })
        .from(stickers)
        .leftJoin(
          userStickers,
          and(
            eq(userStickers.stickerId, stickers.id),
            eq(userStickers.userId, userId)
          )
        )
        .orderBy(stickers.category, stickers.number);

      // Auto-create user_stickers entries for missing ones
      const missingStatuses = allStickers.filter(
        (s) => s.userStickerId === null
      );

      if (missingStatuses.length > 0) {
        for (const s of missingStatuses) {
          await db.insert(userStickers).values({
            userId,
            stickerId: s.id,
            status: "missing",
          });
        }
      }

      // Return with default status for newly created
      const result = allStickers.map((s) => ({
        id: s.id,
        number: s.number,
        category: s.category,
        subcategory: s.subcategory,
        teamId: s.teamId,
        status: (s.userStatus ?? "missing") as "missing" | "owned" | "duplicate",
      }));

      // Apply filters
      let filtered = result;
      if (input?.category) {
        filtered = filtered.filter((s) => s.category === input.category);
      }
      if (input?.status) {
        filtered = filtered.filter((s) => s.status === input.status);
      }
      if (input?.search) {
        const q = input.search.toLowerCase();
        filtered = filtered.filter((s) =>
          s.number.toLowerCase().includes(q)
        );
      }

      return filtered;
    }),

  updateStatus: authedQuery
    .input(
      z.object({
        stickerId: z.number(),
        status: z.enum(["missing", "owned", "duplicate"]),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const userId = ctx.user.id;

      // Upsert: insert or update
      const existing = await db
        .select()
        .from(userStickers)
        .where(
          and(
            eq(userStickers.userId, userId),
            eq(userStickers.stickerId, input.stickerId)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        await db
          .update(userStickers)
          .set({ status: input.status })
          .where(eq(userStickers.id, existing[0].id));
      } else {
        await db.insert(userStickers).values({
          userId,
          stickerId: input.stickerId,
          status: input.status,
        });
      }

      return { success: true };
    }),

  cycleStatus: authedQuery
    .input(z.object({ stickerId: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const db = getDb();
      const userId = ctx.user.id;

      const existing = await db
        .select()
        .from(userStickers)
        .where(
          and(
            eq(userStickers.userId, userId),
            eq(userStickers.stickerId, input.stickerId)
          )
        )
        .limit(1);

      const currentStatus = existing[0]?.status ?? "missing";
      const nextStatus =
        currentStatus === "missing"
          ? "owned"
          : currentStatus === "owned"
            ? "duplicate"
            : "missing";

      if (existing.length > 0) {
        await db
          .update(userStickers)
          .set({ status: nextStatus })
          .where(eq(userStickers.id, existing[0].id));
      } else {
        await db.insert(userStickers).values({
          userId,
          stickerId: input.stickerId,
          status: nextStatus,
        });
      }

      return { status: nextStatus };
    }),

  getStats: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    const userId = ctx.user.id;

    // Get all stickers with status
    const all = await db
      .select({
        category: stickers.category,
        status: userStickers.status,
      })
      .from(stickers)
      .leftJoin(
        userStickers,
        and(
          eq(userStickers.stickerId, stickers.id),
          eq(userStickers.userId, userId)
        )
      );

    const total = all.length;
    const owned = all.filter((s) => s.status === "owned").length;
    const duplicates = all.filter((s) => s.status === "duplicate").length;
    const missing = total - owned - duplicates;

    // Stats by category
    const categoryMap = new Map<string, { total: number; owned: number; duplicates: number }>();
    for (const s of all) {
      const cat = s.category;
      if (!categoryMap.has(cat)) {
        categoryMap.set(cat, { total: 0, owned: 0, duplicates: 0 });
      }
      const stats = categoryMap.get(cat)!;
      stats.total++;
      if (s.status === "owned") stats.owned++;
      if (s.status === "duplicate") stats.duplicates++;
    }

    const byCategory = Array.from(categoryMap.entries()).map(([name, stats]) => ({
      name,
      ...stats,
      missing: stats.total - stats.owned - stats.duplicates,
    }));

    // Get duplicate details
    const dupDetails = await db
      .select({
        id: stickers.id,
        number: stickers.number,
        category: stickers.category,
      })
      .from(stickers)
      .innerJoin(
        userStickers,
        and(
          eq(userStickers.stickerId, stickers.id),
          eq(userStickers.userId, userId),
          eq(userStickers.status, "duplicate")
        )
      )
      .orderBy(stickers.category, stickers.number);

    return {
      total,
      owned,
      duplicates,
      missing,
      percentage: total > 0 ? Math.round((owned / total) * 100) : 0,
      byCategory,
      duplicateDetails: dupDetails,
    };
  }),

  getCategories: authedQuery.query(async () => {
    const db = getDb();
    const result = await db
      .selectDistinct({ category: stickers.category })
      .from(stickers)
      .orderBy(stickers.category);
    return result.map((r) => r.category);
  }),
});
