import { GameEntity, GameItemEntity } from "../models";
import { ItemStatus } from "../models/gameItemEntity";

// ---- GAME ENTITY HELPERS ----

/** Find a game by its reference UUID */
export async function getGameByReference(reference: string) {
  return GameEntity.findOne({
    where: { reference },
    include: [{ model: GameItemEntity, as: "items" }],
  });
}

/** List all games (optionally filter by genre or platform) */
export async function listGames(filters?: {
  genres?: string[];
  played_platform_options?: string[];
}) {
  const where: any = {};

  if (filters?.genres?.length) {
    where.genres = filters.genres; // matches exact array; extend with operators if needed
  }

  if (filters?.played_platform_options?.length) {
    where.played_platform_options = filters.played_platform_options;
  }

  return GameEntity.findAll({ where });
}

// ---- GAME ITEM HELPERS ----

/** Find an item by its reference UUID */
export async function getItemByReference(reference: string) {
  return GameItemEntity.findOne({ where: { reference } });
}

/** List all items with optional filters */
export async function listItems(filters?: {
  gameReference?: string;
  availableToRent?: boolean;
  status?: ItemStatus;
}) {
  const where: any = {};

  if (filters?.gameReference) {
    where.game_reference = filters.gameReference;
  }

  if (filters?.availableToRent !== undefined) {
    where.available_to_rent = filters.availableToRent;
  }

  if (filters?.status) {
    where.status = filters.status;
  }

  return GameItemEntity.findAll({ where });
}

/** Update the status of an item by reference */
export async function updateItemStatus(reference: string, status: ItemStatus) {
  const item = await GameItemEntity.findOne({ where: { reference } });
  if (!item) return null;

  item.status = status;
  await item.save();
  return item;
}

/** Mark an item as rented (set available_to_rent=false and status="rented") */
export async function rentItem(reference: string) {
  const item = await GameItemEntity.findOne({ where: { reference } });
  if (!item) return null;

  if (!item.available_to_rent || item.status !== "available") {
    throw new Error("Item is not available for rent");
  }

  item.available_to_rent = false;
  item.status = "rented";
  await item.save();
  return item;
}

/** Mark an item as returned (set available_to_rent=true and status="available") */
export async function returnItem(reference: string) {
  const item = await GameItemEntity.findOne({ where: { reference } });
  if (!item) return null;

  item.available_to_rent = true;
  item.status = "available";
  await item.save();
  return item;
}
