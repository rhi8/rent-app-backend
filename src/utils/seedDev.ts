import { GameEntity, GameItemEntity } from "../models";

export async function seedDev() {
  const count = await GameEntity.count();
  if (count > 0) return;

  const game = await GameEntity.create({
    name: "Demo Game",
    description: "Seeded game for development",
    genres: ["Action", "RPG"],
    played_platform_options: ["PS5", "PC"],
  });

  await GameItemEntity.create({
    reference: "00000000-0000-0000-0000-000000000001",
    game_reference: game.reference,
    played_platform: "PS5",
    bought_on: new Date(),
    bought_price: 59.99 as any,
    available_to: ["basic", "premium"],
    available_to_rent: true,
    status: "available",
  });
}
