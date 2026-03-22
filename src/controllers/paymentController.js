const mongoose = require("mongoose");
const BookedTicket = require("../model/bookedTicketModel");
const Train = require("../model/trainRoutes");
const { buildPendingBooking } = require("./bookingController");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const toObjectId = (value) => {
  if (mongoose.Types.ObjectId.isValid(value)) {
    return new mongoose.Types.ObjectId(value);
  }
  return value;
};

exports.startPayment = async (req, res) => {
  try {
    const pendingBooking = await buildPendingBooking(req);
    req.session.pendingBooking = pendingBooking;
    return res.redirect(`/payment/${pendingBooking.trainId}`);
  } catch (error) {
    req.flash("error", error.message || "Unable to start payment.");
    return res.redirect("/bookTicket");
  }
};

exports.getPaymentPage = async (req, res) => {
  const pendingBooking = req.session.pendingBooking;
  if (!pendingBooking || pendingBooking.trainId !== req.params.trainId) {
    req.flash("error", "Booking session expired. Please try again.");
    return res.redirect("/bookTicket");
  }
  return res.render("payment", { pendingBooking });
};

exports.processPayment = async (req, res) => {
  const sessionUser = req.session.user;
  const pendingBooking = req.session.pendingBooking;
  const { paymentMethod } = req.body;

  if (!sessionUser || !pendingBooking || pendingBooking.trainId !== req.params.trainId) {
    req.flash("error", "Payment session invalid. Please book again.");
    return res.redirect("/bookTicket");
  }

  if (!["UPI", "CARD"].includes(paymentMethod)) {
    req.flash("error", "Please select a valid payment method.");
    return res.redirect(`/payment/${req.params.trainId}`);
  }

  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const train = await Train.findOneAndUpdate(
      {
        _id: toObjectId(pendingBooking.trainId),
        availableSeats: { $gte: pendingBooking.nop },
      },
      { $inc: { availableSeats: -pendingBooking.nop } },
      { new: true, session }
    );

    if (!train) {
      throw new Error("No seats available.");
    }

    await sleep(1200);

    const createdBooking = await BookedTicket.create(
      [
        {
          user: toObjectId(sessionUser.id),
          userId: toObjectId(sessionUser.id),
          trainId: toObjectId(pendingBooking.trainId),
          fromStation: pendingBooking.fromStation,
          toStation: pendingBooking.toStation,
          distance: pendingBooking.distance,
          jTime: pendingBooking.jTime,
          jDate: pendingBooking.jDate,
          nop: pendingBooking.nop,
          trainRoute: pendingBooking.trainRoute,
          totalAmount: pendingBooking.totalAmount,
          ticketId: pendingBooking.ticketId,
          bookingId: pendingBooking.bookingId,
          paymentMethod,
          status: "CONFIRMED",
          bookingDateTime: new Date(),
        },
      ],
      { session }
    );

    await session.commitTransaction();
    req.session.pendingBooking = null;

    req.flash("success", "Payment successful. Ticket confirmed.");
    return res.render("paymentSuccess", { booking: createdBooking[0] });
  } catch (error) {
    await session.abortTransaction();
    req.flash("error", error.message || "Payment failed. Please try again.");
    return res.redirect("/bookTicket");
  } finally {
    session.endSession();
  }
};
