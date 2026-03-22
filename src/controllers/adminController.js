const BookedTicket = require("../model/bookedTicketModel");
const Train = require("../model/trainRoutes");

exports.getTrainManagement = async (req, res) => {
  try {
    const trains = await Train.find().sort({ createdAt: -1 });
    return res.render("adminTrains", { trains });
  } catch (error) {
    console.error("getTrainManagement error:", error);
    req.flash("error", "Unable to load train management.");
    return res.redirect("/dashboard");
  }
};

exports.createTrain = async (req, res) => {
  try {
    const { fromStation, toStation, distance, jTime, trainRoute, totalSeats } = req.body;
    const parsedSeats = parseInt(totalSeats, 10);

    await Train.create({
      fromStation,
      toStation,
      distance: Number(distance),
      jTime: new Date(jTime),
      trainRoute: Number(trainRoute),
      totalSeats: parsedSeats,
      availableSeats: parsedSeats,
    });

    req.flash("success", "Train route added successfully.");
    return res.redirect("/admin/trains");
  } catch (error) {
    console.error("createTrain error:", error);
    req.flash("error", "Unable to add train route.");
    return res.redirect("/admin/trains");
  }
};

exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await BookedTicket.find()
      .populate("userId", "userName email")
      .populate("trainId")
      .sort({ createdAt: -1 });
    return res.render("adminBookings", { bookings });
  } catch (error) {
    console.error("getAllBookings error:", error);
    req.flash("error", "Unable to load all bookings.");
    return res.redirect("/dashboard");
  }
};
