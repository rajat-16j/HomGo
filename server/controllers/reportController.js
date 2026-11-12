
import Booking from "../models/Booking.js";
import Payment from "../models/Payment.js";
import User from "../models/User.js";

const VALID_PERIODS = ["6months", "3months", "thisYear", "lastYear"];

function getPeriodDates(period) {
  const now = new Date();
  let start;
  let end = new Date(now);

  if (period === "lastYear") {
    start = new Date(now.getFullYear() - 1, 0, 1);
    end = new Date(now.getFullYear(), 0, 1);
  } else if (period === "thisYear") {
    start = new Date(now.getFullYear(), 0, 1);
  } else {
    const months = period === "3months" ? 3 : 6;
    start = new Date(now.getFullYear(), now.getMonth() - months + 1, 1);
  }

  return { start, end, now };
}

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(date) {
  return date.toLocaleDateString("en-IN", { month: "long" });
}

function buildMonthBuckets(start, end) {
  const buckets = [];
  const cursor = new Date(start.getFullYear(), start.getMonth(), 1);

  while (cursor < end) {
    buckets.push({
      key: monthKey(cursor),
      month: monthLabel(cursor),
      bookings: 0,
      revenuePaise: 0,
      completed: 0,
      cancelled: 0,
    });

    cursor.setMonth(cursor.getMonth() + 1);
  }

  return buckets;
}

function dateInRange(value, start, end) {
  if (!value) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date >= start && date < end;
}

function paymentDate(payment) {
  return payment.paidAt || payment.createdAt;
}

export const getReports = async (req, res) => {
  try {
    const requestedPeriod = String(req.query.period || "6months");
    const period = VALID_PERIODS.includes(requestedPeriod)
      ? requestedPeriod
      : "6months";

    const { start, end, now } = getPeriodDates(period);

    // Fetch the relevant records. Revenue is calculated only from Paid payments.
    const [bookings, payments, customers] = await Promise.all([
      Booking.find({
        createdAt: { $gte: start, $lt: end },
      })
        .select("bookingId service bookingStatus createdAt")
        .lean(),

      Payment.find({
        status: "Paid",
        $or: [
          { paidAt: { $gte: start, $lt: end } },
          {
            paidAt: null,
            createdAt: { $gte: start, $lt: end },
          },
        ],
      })
        .select("bookingId amount status paidAt createdAt")
        .lean(),

      User.find({
        role: "customer",
        createdAt: { $gte: start, $lt: end },
      })
        .select("_id createdAt")
        .lean(),
    ]);

    const buckets = buildMonthBuckets(start, end);
    const bucketByKey = new Map(buckets.map((item) => [item.key, item]));

    const bookingsById = new Map();
    const serviceMap = new Map();

    let completedCount = 0;
    let cancelledCount = 0;

    for (const booking of bookings) {
      bookingsById.set(booking.bookingId, booking);

      const key = monthKey(new Date(booking.createdAt));
      const bucket = bucketByKey.get(key);

      if (bucket) {
        bucket.bookings += 1;

        if (booking.bookingStatus === "Completed") {
          bucket.completed += 1;
        }

        if (booking.bookingStatus === "Cancelled") {
          bucket.cancelled += 1;
        }
      }

      if (booking.bookingStatus === "Completed") completedCount += 1;
      if (booking.bookingStatus === "Cancelled") cancelledCount += 1;

      const serviceName = booking.service || "Other";

      if (!serviceMap.has(serviceName)) {
        serviceMap.set(serviceName, {
          name: serviceName,
          bookings: 0,
          revenuePaise: 0,
        });
      }

      serviceMap.get(serviceName).bookings += 1;
    }

    let totalRevenuePaise = 0;

    for (const payment of payments) {
      const amountPaise = Number(payment.amount) || 0;
      const paidDate = paymentDate(payment);

      totalRevenuePaise += amountPaise;

      const bucket = bucketByKey.get(monthKey(new Date(paidDate)));

      if (bucket && dateInRange(paidDate, start, end)) {
        bucket.revenuePaise += amountPaise;
      }

      // Attribute revenue to a service only when the payment references
      // a booking that exists in the selected booking period.
      const booking = bookingsById.get(payment.bookingId);

      if (booking) {
        const serviceName = booking.service || "Other";

        if (!serviceMap.has(serviceName)) {
          serviceMap.set(serviceName, {
            name: serviceName,
            bookings: 0,
            revenuePaise: 0,
          });
        }

        serviceMap.get(serviceName).revenuePaise += amountPaise;
      }
    }

    const maxServiceBookings = Math.max(
      1,
      ...Array.from(serviceMap.values(), (item) => item.bookings)
    );

    const monthlyData = buckets.map((item) => ({
      month: item.month,
      bookings: item.bookings,
      revenue: item.revenuePaise / 100,
      completed: item.completed,
      cancelled: item.cancelled,
    }));

    const serviceReports = Array.from(serviceMap.values())
      .map((item) => ({
        name: item.name,
        bookings: item.bookings,
        revenue: item.revenuePaise / 100,
        percentage: Math.round(
          (item.bookings / maxServiceBookings) * 100
        ),
      }))
      .sort((a, b) => b.bookings - a.bookings);

    const totalBookings = bookings.length;
    const completionRate = totalBookings
      ? Number(((completedCount / totalBookings) * 100).toFixed(1))
      : 0;

    return res.status(200).json({
      success: true,
      period,
      generatedAt: now,
      range: { start, end },
      summary: {
        totalRevenue: totalRevenuePaise / 100,
        totalBookings,
        totalCustomers: customers.length,
        completedJobs: completedCount,
        cancelledBookings: cancelledCount,
        completionRate,
      },
      monthlyData,
      serviceReports,
    });
  } catch (error) {
    console.error("Reports error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate reports.",
    });
  }
};
