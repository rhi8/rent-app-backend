import { Request, Response } from "express";
import { GameEntity, GameItemEntity } from "../../models";
import {
  GENRES,
  PLATFORMS,
  type GenreOption,
  type PlatformOption,
} from "../../models/gameEntity";
import { ITEM_STATUS, type ItemStatus } from "../../models/gameItemEntity";

// tiny helper: ensure every value in arr is inside allowed
function isSubset<T extends string>(arr: unknown, allowed: readonly T[]): arr is T[] {
  return Array.isArray(arr) && arr.every((v) => allowed.includes(v as T));
}

export const createGameEntity = async (req: Request, res: Response) => {
  try {
    const {
      name,
      description,
      genres = [],
      played_platform_options = [],
      items,
    } = req.body;

    if (!name) return res.status(400).json({ error: "name is required" });

    // ✅ Validate genres against enum
    if (!isSubset<GenreOption>(genres, GENRES)) {
      return res.status(400).json({
        error: `Invalid genres. Allowed: ${GENRES.join(", ")}`,
      });
    }

    // ✅ Validate played_platform_options against enum
    if (!isSubset<PlatformOption>(played_platform_options, PLATFORMS)) {
      return res.status(400).json({
        error: `Invalid played_platform_options. Allowed: ${PLATFORMS.join(", ")}`,
      });
    }

    // Create the parent GameEntity
    const game = await GameEntity.create({
      name,
      description,
      genres,
      played_platform_options,
    });

    // Optionally create initial GameItemEntities
    if (Array.isArray(items) && items.length > 0) {
      // Validate each item's played_platform against the chosen options
      const allowedPlatforms = new Set<PlatformOption>(played_platform_options);
      for (const item of items) {
        const p = item.played_platform as PlatformOption | undefined;
        if (p && !allowedPlatforms.has(p)) {
          return res.status(400).json({
            error: `played_platform "${p}" is not in played_platform_options: ${played_platform_options.join(
              ", "
            )}`,
          });
        }
        if (item.status && !ITEM_STATUS.includes(item.status as ItemStatus)) {
          return res.status(400).json({
            error: `Invalid item.status "${item.status}". Allowed: ${ITEM_STATUS.join(", ")}`,
          });
        }
      }

      // Map to creation attributes (defaults included)
      const itemsToCreate = items.map((item: any) => ({
        reference: item.reference, // optional (UUID default if omitted)
        played_platform: item.played_platform || "",
        bought_on: item.bought_on ?? null,
        bought_price: item.bought_price ?? null,
        available_to: item.available_to ?? [],
        available_to_rent:
          typeof item.available_to_rent === "boolean" ? item.available_to_rent : true,
        status: (item.status ?? "available") as ItemStatus,
        game_reference: String(game.reference),
      }));

      await GameItemEntity.bulkCreate(itemsToCreate);
      await game.reload({ include: [{ model: GameItemEntity, as: "items" }] });
    }

    return res.status(201).json(game);
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
};

export const listGameEntities = async (_req: Request, res: Response) => {
  try {
    const games = await GameEntity.findAll();
    return res.json(games);
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
};

export const createGameItemEntity = async (req: Request, res: Response) => {
  try {
    const { gameReference } = req.params;
    const {
      reference,                 // optional UUID
      played_platform,           // required logically
      bought_on,
      bought_price,
      available_to = [],
      available_to_rent = true,
      status = "available",
    } = req.body;

    if (!played_platform) {
      return res.status(400).json({ error: "played_platform is required" });
    }
    if (!ITEM_STATUS.includes(status as ItemStatus)) {
      return res.status(400).json({
        error: `Invalid status "${status}". Allowed: ${ITEM_STATUS.join(", ")}`,
      });
    }

    // Ensure the game exists and platform is allowed
    const game = await GameEntity.findOne({ where: { reference: gameReference } });
    if (!game) return res.status(404).json({ error: "Parent game not found" });

    const allowed = new Set<PlatformOption>(game.played_platform_options ?? []);
    if (allowed.size > 0 && !allowed.has(played_platform as PlatformOption)) {
      return res.status(400).json({
        error: `played_platform "${played_platform}" is not allowed for this game. Allowed: ${[
          ...allowed,
        ].join(", ")}`,
      });
    }

    const item = await GameItemEntity.create({
      reference,
      game_reference: String(gameReference),
      played_platform,
      bought_on: bought_on ?? null,
      bought_price: bought_price ?? null,
      available_to,
      available_to_rent,
      status: status as ItemStatus,
    });

    return res.status(201).json(item);
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
};

export const listGameItemEntities = async (_req: Request, res: Response) => {
  try {
    const items = await GameItemEntity.findAll();
    return res.json(items);
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
};
