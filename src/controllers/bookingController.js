const mongoose = require("mongoose");
const BookedTicket = require("../model/bookedTicketModel");
const Train = require("../model/trainRoutes");
const User = require("../model/userModel");

const toObjectId = (value) => {
  if (mongoose.Types.ObjectId.isValid(value)) {
    return new mongoose.Types.ObjectId(value);
  }
  return value;
};

const generateTicketId = () => {
  const rand = Math.floor(Math.random() * 1_000_000).toString().padStart(6, "0");
  return `TKT${Date.now().toString().slice(-6)}${rand}`;
};

const generateBookingId = () => {
  const rand = Math.floor(Math.random() * 10_000).toString().padStart(4, "0");
  return `BK${Date.now().toString().slice(-8)}${rand}`;
};

exports.getBookTicketPage = async (req, res) => {
  try {
    const { fromStation = "", toStation = "" } = req.query;
    const query = {};

    if (fromStation) {
      query.fromStation = { $regex: fromStation, $options: "i" };
    }
    if (toStation) {
      query.toStation = { $regex: toStation, $options: "i" };
    }

    const trainRoute = await Train.find(query).sort({ trainRoute: 1 });
    return res.render("bookTicket", { trainRoute, filters: { fromStation, toStation } });
  } catch (error) {
    console.error("getBookTicketPage error:", error);
    req.flash("error", "Unable to load trains right now.");
    return res.redirect("/dashboard");
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const sessionUser = req.session.user;
    if (!sessionUser) {
      req.flash("error", "Please log in to view your bookings.");
      return res.redirect("/login");
    }

    const userId = toObjectId(sessionUser.id);
    const ticket = await BookedTicket.find({ userId })
      .populate("trainId")
      .sort({ createdAt: -1 });

    return res.render("myBookings", { ticket });
  } catch (error) {
    console.error("getMyBookings error:", error);
    req.flash("error", "Unable to fetch booking history.");
    return res.redirect("/dashboard");
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const sessionUser = req.session.user;
    if (!sessionUser) {
      req.flash("error", "Please log in.");
      return res.redirect("/login");
    }
    const booking = await BookedTicket.findOne({
      _id: req.params.bookingId,
      userId: toObjectId(sessionUser.id),
    });

    if (!booking) {
      req.flash("error", "Booking not found.");
      return res.redirect("/my-bookings");
    }

    if (booking.status === "CANCELLED") {
      req.flash("error", "This ticket is already cancelled.");
      return res.redirect("/my-bookings");
    }

    booking.status = "CANCELLED";
    await booking.save();

    await Train.findByIdAndUpdate(booking.trainId, {
      $inc: { availableSeats: booking.nop },
    });

    req.flash("success", "Ticket cancelled successfully.");
    return res.redirect("/my-bookings");
  } catch (error) {
    console.error("cancelBooking error:", error);
    req.flash("error", "Unable to cancel ticket right now.");
    return res.redirect("/my-bookings");
  }
};

exports.getTicketById = async (req, res) => {
  try {
    const sessionUser = req.session.user;
    const userId = toObjectId(sessionUser.id);
    const ticket = await BookedTicket.findOne({
      _id: req.params.id,
      userId,
    }).populate("trainId");

    if (!ticket) {
      req.flash("error", "Ticket not found.");
      return res.redirect("/my-bookings");
    }

    return res.render("ticketTemplate", { ticket });
  } catch (error) {
    console.error("getTicketById error:", error);
    req.flash("error", "Unable to load ticket.");
    return res.redirect("/my-bookings");
  }
};

exports.getDashboard = async (req, res) => {
  try {
    const sessionUser = req.session.user;
    const userId = toObjectId(sessionUser.id);

    const [totalBookings, totalUsers, userBookingCount, popularRoutes] = await Promise.all([
      BookedTicket.countDocuments(),
      User.countDocuments(),
      BookedTicket.countDocuments({ userId }),
      BookedTicket.aggregate([
        { $match: { status: "CONFIRMED" } },
        { $group: { _id: "$trainId", bookings: { $sum: 1 } } },
        { $sort: { bookings: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "train-routes",
            localField: "_id",
            foreignField: "_id",
            as: "train",
          },
        },
        { $unwind: "$train" },
      ]),
    ]);

    return res.render("dashboard", {
      analytics: {
        totalBookings,
        totalUsers,
        userBookingCount,
        popularRoutes,
      },
    });
  } catch (error) {
    console.error("dashboard error:", error);
    req.flash("error", "Unable to load dashboard.");
    return res.redirect("/bookTicket");
  }
};

exports.buildPendingBooking = async (req) => {
  const sessionUser = req.session.user;
  const { trainId, jDate, trainType, nop } = req.body;

  if (!sessionUser) {
    throw new Error("Please log in to book a ticket.");
  }
  if (sessionUser.role === "admin") {
    throw new Error("Admins cannot book tickets.");
  }

  if (!trainId || !jDate || !trainType || !nop) {
    throw new Error("Please fill all required booking details.");
  }

  const parsedNop = parseInt(nop, 10);
  if (Number.isNaN(parsedNop) || parsedNop <= 0) {
    throw new Error("Number of passengers must be at least 1.");
  }

  const train = await Train.findById(trainId);
  if (!train) {
    throw new Error("Selected train route not found.");
  }

  if (train.availableSeats < parsedNop) {
    throw new Error("No seats available.");
  }

  const journeyDate = new Date(jDate);
  if (Number.isNaN(journeyDate.getTime())) {
    throw new Error("Invalid journey date.");
  }

  const amountPerKm = trainType === "General" ? 0.5 : 0.9;
  const totalAmount = Math.round(train.distance * amountPerKm * parsedNop * 100) / 100;

  return {
    userId: sessionUser.id.toString(),
    trainId: train._id.toString(),
    fromStation: train.fromStation,
    toStation: train.toStation,
    distance: train.distance,
    jTime: train.jTime,
    jDate: journeyDate,
    nop: parsedNop,
    trainRoute: train.trainRoute,
    trainType,
    totalAmount,
    ticketId: generateTicketId(),
    bookingId: generateBookingId(),
  };
};
