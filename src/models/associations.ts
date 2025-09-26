import { GameEntity } from "./gameEntity";
import { GameItemEntity } from "./gameItemEntity";

/**
 * ORM-level associations for includes/joins.
 * No DB-level foreign keys (constraints: false).
 */
export function applyAssociations() {
  GameEntity.hasMany(GameItemEntity, {
    foreignKey: "gameAssignRef",
    sourceKey: "gameAssignRef",
    as: "items",
    constraints: false,
  });

  GameItemEntity.belongsTo(GameEntity, {
    foreignKey: "gameAssignRef",
    targetKey: "gameAssignRef",
    as: "game",
    constraints: false,
  });
}
