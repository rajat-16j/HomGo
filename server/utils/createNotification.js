
import Notification from "../models/Notification.js";

const createNotification = async ({
  userId,
  type,
  category,
  title,
  message,
  bookingId = null,
  link = "/customer/notifications",
  metadata = {},
}) => {
  try {
    // Anonymous bookings cannot receive customer notifications.
    if (!userId) return null;

    return await Notification.create({
      userId,
      type,
      category,
      title,
      message,
      bookingId,
      link,
      metadata,
    });
  } catch (error) {
    // A notification failure must not break the booking operation.
    console.error("Notification creation failed:", error.message);
    return null;
  }
};

export default createNotification;
