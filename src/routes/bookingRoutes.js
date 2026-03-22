const router = require("express").Router();
const bookingController = require("../controllers/bookingController");

router.get("/my-bookings", bookingController.getMyBookings);
router.post("/cancel/:bookingId", bookingController.cancelBooking);
router.get("/ticket/:id", bookingController.getTicketById);

module.exports = router;
