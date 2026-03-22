const router = require('express').Router();
const { body } = require('express-validator');

const {
  registerUser,
  loginUser,
  logoutUser,
} = require('../controllers/auth/authController');

// Validation rules for registration
const registerValidation = [
  body('userName')
    .trim()
    .notEmpty()
    .withMessage('Name is required'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('Valid email is required'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone is required'),
  body('role')
    .optional()
    .isIn(['user', 'admin'])
    .withMessage('Role must be user or admin'),
];

// Validation rules for login
const loginValidation = [
  body('email')
    .trim()
    .isEmail()
    .withMessage('Valid email is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

router.get("/logout", (req, res) => {
  res.clearCookie("token");

  if (req.session) {
    req.session.destroy(() => {
      res.redirect("/login");
    });
  } else {
    res.redirect("/login");
  }
});



router.get("/logout", (req, res) => {
    res.clearCookie("token");   // if using JWT cookie
    res.redirect("/login");
});

router.get("/logout", (req, res) => {
    res.clearCookie("token");
    res.redirect("/login");
});


router.post('/register', registerValidation, registerUser);
router.post('/login', loginValidation, loginUser);
router.post('/logout', logoutUser);

module.exports = router;