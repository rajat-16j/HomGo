
import express from "express";

import {
    getMyNotifications,
    getUnreadNotificationCount,
    markAllNotificationsRead,
    markNotificationRead,
    markNotificationUnread,
    deleteNotification,
    deleteReadNotifications,
} from "../controllers/notificationController.js";

import { requireCustomer } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(requireCustomer);

router.get("/unread-count", getUnreadNotificationCount);
router.patch("/read-all", markAllNotificationsRead);
router.delete("/read", deleteReadNotifications);

router.get("/", getMyNotifications);

router.patch("/:id/read", markNotificationRead);
router.patch("/:id/unread", markNotificationUnread);
router.delete("/:id", deleteNotification);

export default router;
