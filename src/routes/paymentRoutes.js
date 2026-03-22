const router = require("express").Router();
const paymentController = require("../controllers/paymentController");

router.post("/start", paymentController.startPayment);
router.get("/:trainId", paymentController.getPaymentPage);
router.post("/:trainId", paymentController.processPayment);

module.exports = router;
