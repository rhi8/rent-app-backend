import "dotenv/config";
import app from "./app";
import { sequelize } from "./models";
// import { seedDev } from "./utils/seedDev";

(async () => {
  try {
    await sequelize.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');

    // ⬇️ do NOT auto-alter on every boot
    await sequelize.sync();

    // if (process.env.NODE_ENV !== "production") await seedDev();

    const PORT = Number(process.env.PORT || 5000);
    app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
})();
