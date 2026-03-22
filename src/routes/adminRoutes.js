const router = require("express").Router();
const isAdmin = require("../middleware/isAdmin");
const adminController = require("../controllers/adminController");

router.use(isAdmin);
router.get("/trains", adminController.getTrainManagement);
router.post("/trains", adminController.createTrain);
router.get("/bookings", adminController.getAllBookings);

module.exports = router;
