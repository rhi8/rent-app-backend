import { Model, DataTypes, Sequelize, Optional, CreationOptional } from "sequelize";
import type { GameItemEntity } from "./gameItemEntity";

// TypeScript enums (validation only; DB stores plain STRING[])
export const PLATFORMS = [
  "PS4",
  "PS5",
  "Xbox One",
  "Xbox Series X",
  "Nintendo Switch",
  "PC",
] as const;
export type PlatformOption = (typeof PLATFORMS)[number];

export const GENRES = [
  "Action",
  "Adventure",
  "RPG",
  "Shooter",
  "Strategy",
  "Sports",
  "Racing",
  "Fighting",
  "Puzzle",
  "Simulation",
  "Horror",
  "MMO",
  "Platformer",
] as const;
export type GenreOption = (typeof GENRES)[number];

export interface GameEntityAttributes {
  id: number;
  reference: string;
  name: string;
  description?: string | null;
  created_date: Date;
  genres: string[];                  // DB: STRING[] (validated in controllers)
  played_platform_options: string[]; // DB: STRING[] (validated in controllers)
}

export type GameEntityCreationAttributes = Optional<
  GameEntityAttributes,
  "id" | "reference" | "description" | "created_date" | "genres" | "played_platform_options"
>;

export class GameEntity
  extends Model<GameEntityAttributes, GameEntityCreationAttributes>
  implements GameEntityAttributes
{
  declare id: CreationOptional<number>;
  declare reference: CreationOptional<string>;
  declare name: string;
  declare description: CreationOptional<string | null>;
  declare created_date: CreationOptional<Date>;
  declare genres: CreationOptional<string[]>;
  declare played_platform_options: CreationOptional<string[]>;

  declare readonly items?: GameItemEntity[];

  static initModel(sequelize: Sequelize): typeof GameEntity {
    GameEntity.init(
      {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        reference: {
          type: DataTypes.UUID,
          allowNull: false,
          unique: true,
          defaultValue: DataTypes.UUIDV4,
        },
        name: { type: DataTypes.STRING, allowNull: false },
        description: { type: DataTypes.TEXT, allowNull: true },
        created_date: {
          type: DataTypes.DATE,
          allowNull: false,
          defaultValue: DataTypes.NOW,
        },
        // ⬇️ switched from ARRAY(ENUM) to ARRAY(STRING)
        genres: {
          type: DataTypes.ARRAY(DataTypes.STRING),
          allowNull: false,
          defaultValue: [],
        },
        // ⬇️ switched from ARRAY(ENUM) to ARRAY(STRING)
        played_platform_options: {
          type: DataTypes.ARRAY(DataTypes.STRING),
          allowNull: false,
          defaultValue: [],
        },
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

  static associate(models: any) {
    GameEntity.hasMany(models.GameItemEntity, {
      foreignKey: "game_reference",
      sourceKey: "reference",
      as: "items",
    });
  }
}
