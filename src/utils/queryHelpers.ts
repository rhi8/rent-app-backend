// src/utils/queryHelpers.ts
import { Op, Order } from "sequelize";
import { GameEntity, GameItemEntity } from "../models";
import { ItemStatus } from "../models/gameItemEntity";

/** Get a single game by its public ref (excludes soft-deleted). */
export async function getGameByAssignRef(gameAssignRef: string) {
  return GameEntity.findOne({
    where: { gameAssignRef, is_deleted: false },
    include: [
      {
        model: GameItemEntity,
        as: "items",
        where: { is_deleted: false },
        required: false,
      },
    ],
  });
}

/** Get a single item by its public ref (excludes soft-deleted). */
export async function getItemByAssignRef(gameItemAssignRef: string) {
  return GameItemEntity.findOne({
    where: { gameItemAssignRef, is_deleted: false },
  });
}

/**
 * Search / filter games with pagination and optional item-level filters.
 * - distinct: true so count() isn’t inflated by JOINs.
 * - include.required = false so games without matching items still appear.
 */
export async function findGamesByFilter(opts: {
  name?: string;                     // ILIKE partial name
  genres?: string[];                 // overlaps any
  played_platform?: string | string[]; // overlaps any of game.played_platform_options
  item_status?: ItemStatus;          // filter items by status
  available_for_rent?: boolean;      // filter items by rentable
  page?: number;
  pageSize?: number;
  sortBy?: string;                   // e.g., "created_date", "name"
  sortDir?: "ASC" | "DESC";
}) {
  const {
    name,
    genres,
    played_platform,
    item_status,
    available_for_rent,
    page = 1,
    pageSize = 20,
    sortBy = "created_date",
    sortDir = "DESC",
  } = opts;

  const whereGame: any = { is_deleted: false };

  if (name && typeof name === "string") {
    whereGame.name = { [Op.iLike]: `%${name}%` };
  }

  if (Array.isArray(genres) && genres.length > 0) {
    whereGame.genres = { [Op.overlap]: genres };
  }

  if (played_platform && (Array.isArray(played_platform) ? played_platform.length : true)) {
    const arr = Array.isArray(played_platform) ? played_platform : [played_platform];
    whereGame.played_platform_options = { [Op.overlap]: arr };
  }

  const include: any[] = [];
  if (item_status || available_for_rent !== undefined) {
    include.push({
      model: GameItemEntity,
      as: "items",
      required: false,
      where: {
        is_deleted: false,
        ...(item_status ? { status: item_status } : {}),
        ...(available_for_rent !== undefined ? { available_for_rent } : {}),
      },
    });
  }

  const offset = (Math.max(1, Number(page)) - 1) * Math.max(1, Number(pageSize));
  const limit = Math.max(1, Number(pageSize));
  const order: Order = [[String(sortBy), String(sortDir).toUpperCase() === "ASC" ? "ASC" : "DESC"]];

  const { rows, count } = await GameEntity.findAndCountAll({
    where: whereGame,
    include,
    offset,
    limit,
    order,
    distinct: true,
  });

  return {
    total: typeof count === "number" ? count : Array.isArray(count) ? count.length : 0,
    page: Number(page),
    pageSize: Number(pageSize),
    data: rows,
  };
}

/** Very simple "similar games" helper by first token of name. */
export async function findSimilarGamesByName(name: string, limit = 10) {
  const token = name?.trim().split(/\s+/)[0];
  if (!token) return [];
  return GameEntity.findAll({
    where: {
      is_deleted: false,
      name: { [Op.iLike]: `%${token}%` },
    },
    limit,
    order: [["created_date", "DESC"]] as Order,
  });
}

/** List items with optional filters (excludes soft-deleted by default). */
export async function listItems(filters?: {
  gameAssignRef?: string;
  available_for_rent?: boolean;
  status?: ItemStatus;
  page?: number;
  pageSize?: number;
  sortBy?: string;                   // e.g., "gameItemAssignRef", "purchase_date"
  sortDir?: "ASC" | "DESC";
}) {
  const {
    gameAssignRef,
    available_for_rent,
    status,
    page = 1,
    pageSize = 50,
    sortBy = "gameItemAssignRef",
    sortDir = "DESC",
  } = filters || {};

  const where: any = { is_deleted: false };
  if (gameAssignRef) where.gameAssignRef = gameAssignRef;
  if (available_for_rent !== undefined) where.available_for_rent = available_for_rent;
  if (status) where.status = status;

  const offset = (Math.max(1, Number(page)) - 1) * Math.max(1, Number(pageSize));
  const limit = Math.max(1, Number(pageSize));
  const order: Order = [[String(sortBy), String(sortDir).toUpperCase() === "ASC" ? "ASC" : "DESC"]];

  const { rows, count } = await GameItemEntity.findAndCountAll({
    where,
    offset,
    limit,
    order,
    distinct: true,
  });

  return {
    total: typeof count === "number" ? count : Array.isArray(count) ? count.length : 0,
    page: Number(page),
    pageSize: Number(pageSize),
    data: rows,
  };
}

/** Soft-delete helpers (no hard delete). */
export async function softDeleteGame(gameAssignRef: string) {
  const game = await GameEntity.findOne({ where: { gameAssignRef, is_deleted: false } });
  if (!game) return null;
  await game.update({ is_deleted: true, deleted_at: new Date() });
  await GameItemEntity.update(
    { is_deleted: true, deleted_at: new Date() },
    { where: { gameAssignRef, is_deleted: false } }
  );
  return game;
}

export async function softDeleteItem(gameItemAssignRef: string) {
  const item = await GameItemEntity.findOne({ where: { gameItemAssignRef, is_deleted: false } });
  if (!item) return null;
  await item.update({ is_deleted: true, deleted_at: new Date() });
  return item;
}
