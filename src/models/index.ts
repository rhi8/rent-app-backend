import { Sequelize } from "sequelize";
import { GameEntity } from "./gameEntity";
import { GameItemEntity } from "./gameItemEntity";
import { applyAssociations } from "./associations";

const databaseUrl = process.env.DATABASE_URL as string;

export const sequelize = new Sequelize(databaseUrl, {
  dialect: "postgres",
  logging: false,
});

// init models
GameEntity.initModel(sequelize);
GameItemEntity.initModel(sequelize);

// apply all associations in one place
applyAssociations();

export { GameEntity, GameItemEntity };
