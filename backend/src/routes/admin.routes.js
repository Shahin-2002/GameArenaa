import express from "express";
import {
  creditUserWallet,
  createUserByAdmin,
  deleteUserByAdmin,
  listUsers,
  listRecentUsers,
  setUserBanStatus,
} from "../controllers/admin.controller.js";
import {
  addSupportMessage,
  getTicketByAdmin,
  listAllTickets,
} from "../controllers/ticket.controller.js";
import { auth, requireAdmin, requireSuperAdmin } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.use(auth, requireAdmin);

router.get("/users", listUsers);
router.get("/users/recent", listRecentUsers);
router.post("/users", createUserByAdmin);
router.patch("/users/:id/ban", setUserBanStatus);
router.patch("/users/:id/wallet/credit", requireSuperAdmin, creditUserWallet);
router.delete("/users/:id", deleteUserByAdmin);

router.get("/tickets", listAllTickets);
router.get("/tickets/:id", getTicketByAdmin);
router.post("/tickets/:id/reply", addSupportMessage);

export default router;
