import express from "express";
import inventoryRoutes from "./routes/admin/inventoryRoutes";

const app = express();
app.use(express.json());

app.use("/api/admin/inventory", inventoryRoutes);

app.get("/", (_req, res) => {
  res.json({ message: "API is running" });
});

export default app;
