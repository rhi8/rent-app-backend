import { Model, DataTypes, Sequelize, Optional, CreationOptional } from "sequelize";

export const ITEM_STATUS = [
  "available",
  "reserved",
  "rented",
  "maintenance",
  "lost",
  "sold",
] as const;
export type ItemStatus = (typeof ITEM_STATUS)[number];

export interface GameItemEntityAttributes {
  id: number;
  reference: string;
  game_reference: string;
  played_platform: string;          // e.g. "PS5" for this disc
  bought_on?: Date | null;
  bought_price?: number | null;     // DECIMAL(10,2); can switch to INTEGER cents if you prefer
  available_to: string[];
  available_to_rent: boolean;
  status: ItemStatus;
}

export type GameItemEntityCreationAttributes = Optional<
  GameItemEntityAttributes,
  | "id"
  | "reference"
  | "played_platform"
  | "bought_on"
  | "bought_price"
  | "available_to"
  | "available_to_rent"
  | "status"
>;

export class GameItemEntity
  extends Model<GameItemEntityAttributes, GameItemEntityCreationAttributes>
  implements GameItemEntityAttributes
{
  declare id: CreationOptional<number>;
  declare reference: CreationOptional<string>;
  declare game_reference: string;
  declare played_platform: CreationOptional<string>;
  declare bought_on: CreationOptional<Date | null>;
  declare bought_price: CreationOptional<number | null>;
  declare available_to: CreationOptional<string[]>;
  declare available_to_rent: CreationOptional<boolean>;
  declare status: CreationOptional<ItemStatus>;

  static initModel(sequelize: Sequelize): typeof GameItemEntity {
    GameItemEntity.init(
      {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        reference: {
          type: DataTypes.UUID,
          allowNull: false,
          unique: true,
          defaultValue: DataTypes.UUIDV4,
        },
        game_reference: {
          type: DataTypes.UUID,
          allowNull: false,
          references: { model: "game_entities", key: "reference" },
          onDelete: "CASCADE",
        },
        played_platform: {
          type: DataTypes.STRING,
          allowNull: false,
          defaultValue: "", // set explicitly when creating an item, e.g. "PS5"
        },
        bought_on: { type: DataTypes.DATE, allowNull: true },
        bought_price: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
        available_to: {
          type: DataTypes.ARRAY(DataTypes.STRING),
          allowNull: false,
          defaultValue: [],
        },
        available_to_rent: {
          type: DataTypes.BOOLEAN,
          allowNull: false,
          defaultValue: true,
        },
        status: {
          type: DataTypes.ENUM(...ITEM_STATUS),
          allowNull: false,
          defaultValue: "available",
        },
      },
      {
        tableName: "game_item_entities",
        sequelize,
        timestamps: false,
        underscored: true,
      }
    );
    return GameItemEntity;
  }

  static associate(models: any) {
    GameItemEntity.belongsTo(models.GameEntity, {
      foreignKey: "game_reference",
      targetKey: "reference",
      as: "game",
    });
  }
}
