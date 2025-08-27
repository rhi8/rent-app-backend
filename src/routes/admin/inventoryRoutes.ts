import { Router } from "express";
import { authenticate, authorize } from "../../middlewares/authMiddleware";
import {
  createGameEntity,
  listGameEntities,
  createGameItemEntity,
  listGameItemEntities,
} from "../../controllers/admin/inventoryController";

const router = Router();

router.post("/", authenticate, authorize(), createGameEntity);
router.get("/", authenticate, authorize(), listGameEntities);

router.post("/:gameReference/items", authenticate, authorize(), createGameItemEntity);
router.get("/items", authenticate, authorize(), listGameItemEntities);

export default router;
