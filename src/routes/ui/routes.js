const express = require('express');
const router = express.Router();
const User = require('../../model/userModel');
const bookingController = require("../../controllers/bookingController");

router.get('/dashboard', bookingController.getDashboard);
router.get("/bookTicket", bookingController.getBookTicketPage);
router.get("/my-bookings", bookingController.getMyBookings);
router.get("/bookTicketList", (req, res) => res.redirect("/my-bookings"));
router.get("/ticket/:id", bookingController.getTicketById);

// Profile - show currently logged-in user's data from signup
router.get("/profile", async (req, res) => {
  const sessionUser = req.session.user;
  if (!sessionUser) {
    req.flash("error", "Please log in to view your profile.");
    return res.redirect("/login");
  }

  const user = await User.findById(sessionUser.id);
  if (!user) {
    req.flash("error", "User not found.");
    return res.redirect("/login");
  }

  res.render("profile", { user });
});

module.exports = router;