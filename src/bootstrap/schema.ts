import { sequelize } from "../models";

/**
 * Creates tables if they don't exist. No alter.
 * Call from server startup before starting the HTTP server.
 */
export async function ensureSchema() {
  await sequelize.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');
  await sequelize.sync(); // creates missing tables only (no alter)
}
