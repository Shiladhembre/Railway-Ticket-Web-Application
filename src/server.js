const express = require("express");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const flash = require("connect-flash");

require("dotenv").config({ path: require("path").join(__dirname, "../.env") });

const app = express();

// ✅ MongoDB Atlas connection
const connectDB = require("./db");
connectDB();

// Optional logging
try {
  fetch("http://127.0.0.1:7242/ingest/0c9924b9-03ee-47b2-821a-bc201b82c51d", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      id: "log_server_start",
      runId: "pre-fix",
      hypothesisId: "A,B",
      location: "src/server.js:top",
      message: "Server file loaded",
      data: {},
      timestamp: Date.now(),
    }),
  }).catch(() => {});
} catch (_) {}

// ✅ Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev"));

// ✅ Session (ONLY ONCE)
app.use(
  session({
    secret: process.env.SESSION_SECRET || "mysecretkey",
    resave: false,
    saveUninitialized: false,
  })
);

// ✅ Flash (ONLY ONCE)
app.use(flash());

// ✅ GLOBAL VARIABLES (IMPORTANT)
app.use((req, res, next) => {
  res.locals.successMessages = req.flash("success");
  res.locals.errorMessages = req.flash("error");
  res.locals.currentUser = req.session.user || null;
  res.locals.currentPath = req.path; // ⭐ FIXED
  next();
});

// ✅ View Engine
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use("views", express.static("views"));

// ✅ Auth Routes
app.use("/api/auth", require("./routes/auth"));

// ✅ Public Routes
app.get("/login", (req, res) => {
  if (req.session.user) {
    return res.redirect("/dashboard");
  }
  res.render("login");
});

app.get("/register", (req, res) => {
  if (req.session.user) {
    return res.redirect("/dashboard");
  }
  res.render("register");
});

app.use("/", require("./routes/ui/publicRoutes.js"));

// ✅ Protected Routes
const jwt = require("./middleware/jwt");
app.use(jwt);

app.use("/", require("./routes/ui/routes.js"));
app.use("/api/train", require("./routes/trainRoutes.js"));
app.use("/payment", require("./routes/paymentRoutes.js"));
app.use("/booking", require("./routes/bookingRoutes.js"));
app.use("/admin", require("./routes/adminRoutes.js"));

// ✅ Model
const trainRoute = require("./model/trainRoutes.js");

// ✅ Dummy Data Function
const addRoute = async () => {
  const dummyData = [
    { fromStation: "Mumbai", toStation: "Pune", distance: 192, jTime: "2026-01-15T06:00:00.000Z", trainRoute: 101, totalSeats: 100, availableSeats: 100 },
    { fromStation: "Pune", toStation: "Nagpur", distance: 721, jTime: "2026-01-15T18:30:00.000Z", trainRoute: 102, totalSeats: 120, availableSeats: 120 },
    { fromStation: "Mumbai", toStation: "Delhi", distance: 1384, jTime: "2026-01-16T08:15:00.000Z", trainRoute: 103, totalSeats: 150, availableSeats: 150 },
    { fromStation: "Hyderabad", toStation: "Bengaluru", distance: 569, jTime: "2026-01-16T22:45:00.000Z", trainRoute: 104, totalSeats: 110, availableSeats: 110 },
    { fromStation: "Chennai", toStation: "Coimbatore", distance: 497, jTime: "2026-01-17T05:30:00.000Z", trainRoute: 105, totalSeats: 90, availableSeats: 90 },
    { fromStation: "Kolkata", toStation: "Patna", distance: 532, jTime: "2026-01-17T14:20:00.000Z", trainRoute: 106, totalSeats: 95, availableSeats: 95 },
    { fromStation: "Ahmedabad", toStation: "Jaipur", distance: 657, jTime: "2026-01-18T07:10:00.000Z", trainRoute: 107, totalSeats: 100, availableSeats: 100 },
    { fromStation: "Bhopal", toStation: "Indore", distance: 194, jTime: "2026-01-18T17:40:00.000Z", trainRoute: 108, totalSeats: 80, availableSeats: 80 },
    { fromStation: "Lucknow", toStation: "Varanasi", distance: 286, jTime: "2026-01-19T09:00:00.000Z", trainRoute: 109, totalSeats: 75, availableSeats: 75 },
    { fromStation: "Parbhani", toStation: "Aurangabad", distance: 191, jTime: "2026-01-19T16:15:00.000Z", trainRoute: 110, totalSeats: 70, availableSeats: 70 }
  ];

  try {
    const count = await trainRoute.countDocuments();

    if (count === 0) {
      await trainRoute.insertMany(dummyData);
      console.log("✅ Dummy data added successfully");
    } else {
      await trainRoute.updateMany(
        { totalSeats: { $exists: false } },
        { $set: { totalSeats: 100, availableSeats: 100 } }
      );
      console.log("⚡ Dummy data already exists");
    }
  } catch (err) {
    console.log("❌ Error inserting dummy data:", err.message);
  }
};

// ✅ Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  await addRoute();
});