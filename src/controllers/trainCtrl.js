const { startPayment } = require("./paymentController");
const Train = require("../model/trainRoutes");

exports.bookTicket = async (req, res) => {
  try {
    if (!req.body.trainId && req.body.trainRoute) {
      const selectedTrain = await Train.findOne({ trainRoute: Number(req.body.trainRoute) });
      if (selectedTrain) {
        req.body.trainId = selectedTrain._id.toString();
      }
    }
    return startPayment(req, res);
  } catch (error) {
    console.error("Book ticket redirect error:", error);
    req.flash("error", "Unable to proceed to payment.");
    return res.redirect("/bookTicket");
  }
};