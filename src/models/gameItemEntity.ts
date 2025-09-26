import { Model, DataTypes, Sequelize, Optional, CreationOptional } from "sequelize";

export const ITEM_STATUS = ["available","reserved","rented","unavailable","lost","sold"] as const;
export type ItemStatus = (typeof ITEM_STATUS)[number];

export interface GameItemEntityAttributes {
  id: number;
  gameItemAssignRef: string;           // public UUID for the item
  gameAssignRef: string;               // stores parent gameAssignRef (no FK)
  played_platform: string;
  purchase_date?: Date | null;         // was bought_on
  purchase_price?: number | null;      // was bought_price
  subscription_available_to: string[]; // was available_to
  available_for_rent: boolean;         // was available_to_rent
  status: ItemStatus;                  // ENUM scalar
  is_deleted: boolean;
  deleted_at?: Date | null;
}

export type GameItemEntityCreationAttributes = Optional<
  GameItemEntityAttributes,
  | "id"
  | "gameItemAssignRef"
  | "played_platform"
  | "purchase_date"
  | "purchase_price"
  | "subscription_available_to"
  | "available_for_rent"
  | "status"
  | "is_deleted"
  | "deleted_at"
>;

export class GameItemEntity
  extends Model<GameItemEntityAttributes, GameItemEntityCreationAttributes>
  implements GameItemEntityAttributes {
  declare id: CreationOptional<number>;
  declare gameItemAssignRef: CreationOptional<string>;
  declare gameAssignRef: string;
  declare played_platform: CreationOptional<string>;
  declare purchase_date: CreationOptional<Date | null>;
  declare purchase_price: CreationOptional<number | null>;
  declare subscription_available_to: CreationOptional<string[]>;
  declare available_for_rent: CreationOptional<boolean>;
  declare status: CreationOptional<ItemStatus>;
  declare is_deleted: CreationOptional<boolean>;
  declare deleted_at: CreationOptional<Date | null>;

  static initModel(sequelize: Sequelize): typeof GameItemEntity {
    GameItemEntity.init(
      {
        id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
        gameItemAssignRef: {
          type: DataTypes.UUID,
          allowNull: false,
          unique: true,
          defaultValue: DataTypes.UUIDV4,
        },
        gameAssignRef: {
          type: DataTypes.UUID,
          allowNull: false, // holds the parent's gameAssignRef (no DB FK)
        },
        played_platform: { type: DataTypes.STRING, allowNull: false, defaultValue: "" },
        purchase_date: { type: DataTypes.DATE, allowNull: true },
        purchase_price: { type: DataTypes.DECIMAL(10, 2), allowNull: true },
        subscription_available_to: { type: DataTypes.ARRAY(DataTypes.STRING), allowNull: false, defaultValue: [] },
        available_for_rent: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
        status: { type: DataTypes.ENUM(...ITEM_STATUS), allowNull: false, defaultValue: "available" },
        is_deleted: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
        deleted_at: { type: DataTypes.DATE, allowNull: true },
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
}
