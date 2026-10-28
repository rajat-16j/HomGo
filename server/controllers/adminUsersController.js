
import User from "../models/User.js";

export const getAllUsers = async (req, res) => {
  try {
    const {
      search = "",
      status = "All Status",
      sort = "newest",
    } = req.query;

    const filter = { role: "customer" };

    if (["Active", "Inactive"].includes(status)) {
      filter.status = status;
    }

    const users = await User.find(filter)
      .select(
        "fullName phone alternatePhone email dateOfBirth profilePhoto addresses role status createdAt updatedAt"
      )
      .sort({ createdAt: sort === "oldest" ? 1 : -1 })
      .lean();

    const keyword = String(search).trim().toLowerCase();

    const filteredUsers = keyword
      ? users.filter((user) => {
          const addressText = (user.addresses || [])
            .map((address) =>
              [
                address.city,
                address.state,
                address.pinCode,
              ].join(" ")
            )
            .join(" ");

          return [
            user.fullName,
            user.email,
            user.phone,
            user.alternatePhone,
            user.role,
            user.status,
            addressText,
          ].some((value) =>
            String(value || "")
              .toLowerCase()
              .includes(keyword)
          );
        })
      : users;

    const now = new Date();
    const monthStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const total = users.length;
    const active = users.filter(
      (user) => user.status === "Active"
    ).length;
    const inactive = users.filter(
      (user) => user.status === "Inactive"
    ).length;
    const newThisMonth = users.filter(
      (user) => new Date(user.createdAt) >= monthStart
    ).length;

    return res.status(200).json({
      success: true,
      users: filteredUsers,
      stats: {
        total,
        active,
        inactive,
        newThisMonth,
      },
    });
  } catch (error) {
    console.error("Get admin users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch registered users.",
    });
  }
};
