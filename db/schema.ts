import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  bigint,
  json,
  uniqueIndex,
} from "drizzle-orm/mysql-core";

// ─── Users (managed by auth) ───
export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Teams (World Cup teams) ───
export const teams = mysqlTable("teams", {
  id: serial("id").primaryKey(),
  code: varchar("code", { length: 10 }).notNull().unique(),
  name: varchar("name", { length: 100 }).notNull(),
  flag: varchar("flag", { length: 10 }),
  groupName: varchar("group_name", { length: 1 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Team = typeof teams.$inferSelect;
export type InsertTeam = typeof teams.$inferInsert;

// ─── Stickers (album catalog) ───
export const stickers = mysqlTable("stickers", {
  id: serial("id").primaryKey(),
  number: varchar("number", { length: 10 }).notNull(),
  category: varchar("category", { length: 50 }).notNull(),
  subcategory: varchar("subcategory", { length: 50 }),
  teamId: bigint("teamId", { mode: "number", unsigned: true }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (table) => [
  uniqueIndex("sticker_number_idx").on(table.number),
]);

export type Sticker = typeof stickers.$inferSelect;
export type InsertSticker = typeof stickers.$inferInsert;

// ─── User Stickers (collection status per user) ───
export const userStickers = mysqlTable("user_stickers", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull(),
  stickerId: bigint("stickerId", { mode: "number", unsigned: true }).notNull(),
  status: mysqlEnum("status", ["missing", "owned", "duplicate"]).default("missing").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
}, (table) => [
  uniqueIndex("user_sticker_unique_idx").on(table.userId, table.stickerId),
]);

export type UserSticker = typeof userStickers.$inferSelect;
export type InsertUserSticker = typeof userStickers.$inferInsert;

// ─── Trades (exchange offers) ───
export const trades = mysqlTable("trades", {
  id: serial("id").primaryKey(),
  offeredBy: bigint("offeredBy", { mode: "number", unsigned: true }).notNull(),
  requestedBy: bigint("requestedBy", { mode: "number", unsigned: true }),
  offerStickers: json("offerStickers").$type<number[]>(),
  requestStickers: json("requestStickers").$type<number[]>(),
  status: mysqlEnum("status", ["open", "accepted", "completed", "cancelled"]).default("open").notNull(),
  message: text("message"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
});

export type Trade = typeof trades.$inferSelect;
export type InsertTrade = typeof trades.$inferInsert;
