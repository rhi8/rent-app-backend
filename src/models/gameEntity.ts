import { Model, DataTypes, Sequelize, Optional, CreationOptional } from "sequelize";
import type { GameItemEntity } from "./gameItemEntity";

// App-level enums (validated in controllers; DB stores STRING[])
export const PLATFORMS = ["PS4","PS5","Xbox One","Xbox Series X","Nintendo Switch","PC"] as const;
export type PlatformOption = (typeof PLATFORMS)[number];

export const GENRES = ["Action","Adventure","RPG","Shooter","Strategy","Sports","Racing","Fighting","Puzzle","Simulation","Horror","MMO","Platformer"] as const;
export type GenreOption = (typeof GENRES)[number];

export interface GameEntityAttributes {
  id: number;
  gameAssignRef: string;             // public UUID for game
  name: string;
  description?: string | null;
  created_date: Date;
  genres: string[];                  // STRING[] in DB; validated in code
  played_platform_options: string[]; // STRING[] in DB; validated in code
  game_rating?: number | null;       // 1..5
  is_deleted: boolean;
  deleted_at?: Date | null;
}

export type GameEntityCreationAttributes = Optional<
  GameEntityAttributes,
  "id" | "gameAssignRef" | "description" | "created_date" | "genres" | "played_platform_options" | "game_rating" | "is_deleted" | "deleted_at"
>;

export class GameEntity
  extends Model<GameEntityAttributes, GameEntityCreationAttributes>
  implements GameEntityAttributes {
  declare id: CreationOptional<number>;
  declare gameAssignRef: CreationOptional<string>;
  declare name: string;
  declare description: CreationOptional<string | null>;
  declare created_date: CreationOptional<Date>;
  declare genres: CreationOptional<string[]>;
  declare played_platform_options: CreationOptional<string[]>;
  declare game_rating: CreationOptional<number | null>;
  declare is_deleted: CreationOptional<boolean>;
  declare deleted_at: CreationOptional<Date | null>;

  declare readonly items?: GameItemEntity[];

  static initModel(sequelize: Sequelize): typeof GameEntity {
    GameEntity.init(
      {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        gameAssignRef: {
          type: DataTypes.UUID,
          allowNull: false,
          unique: true,
          defaultValue: DataTypes.UUIDV4,
        },
        name: { type: DataTypes.STRING, allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: true },
        created_date: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
        genres: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: false, defaultValue: [] },
        played_platform_options: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: false, defaultValue: [] },
        game_rating: { type: DataTypes.INTEGER, allowNull: true, validate: { min: 1, max: 5 } },
        is_deleted: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        deleted_at: { type: DataTypes.DATE, allowNull: true },
      },
      {
        tableName: "game_entities",
        sequelize,
        timestamps: false,
        underscored: true,
      }
    );
    return GameEntity;
  }
}
