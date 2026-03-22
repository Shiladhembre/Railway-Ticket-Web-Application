const User = require('../../model/userModel');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');


const JWT_SECRET = process.env.JWT_SECRET || 'gtbsystem123';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';


exports.registerUser = async (req, res) => {
  try {
   
    try {
      
      fetch("http://127.0.0.1:7242/ingest/0c9924b9-03ee-47b2-821a-bc201b82c51d", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: "log_register_entry",
          runId: "auth-debug",
          hypothesisId: "H1,H2,H3",
          location: "authController.js:registerUser:entry",
          message: "Entered registerUser",
          data: { hasBody: !!req.body, keys: Object.keys(req.body || {}) },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
    } catch (_) {}
    


    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMessages = errors.array().map((err) => err.msg);
      req.flash('error', errorMessages);

    
      try {
        fetch("http://127.0.0.1:7242/ingest/0c9924b9-03ee-47b2-821a-bc201b82c51d", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: "log_register_validation_fail",
            runId: "auth-debug",
            hypothesisId: "H1",
            location: "authController.js:registerUser:validation",
            message: "Register validation failed",
            data: { errorCount: errorMessages.length },
            timestamp: Date.now(),
          }),
        }).catch(() => {});
      } catch (_) {}
      

      return res.status(422).redirect('/register');
    }

    const { userName, email, password, phone, role } = req.body;

    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      req.flash('error', 'User already exists with this email');

      
      try {
        fetch("http://127.0.0.1:7242/ingest/0c9924b9-03ee-47b2-821a-bc201b82c51d", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: "log_register_existing_user",
            runId: "auth-debug",
            hypothesisId: "H2",
            location: "authController.js:registerUser:existingUser",
            message: "Register blocked: user already exists",
            data: {},
            timestamp: Date.now(),
          }),
        }).catch(() => {});
      } catch (_) {}
      

      return res.status(400).redirect('/register');
    }

    
    const hash = await bcrypt.hash(password, 10);

    
    const newUser = new User({
      userName,
      email,
      password: hash,
      phone,
      role: role || "user",
    });

    await newUser.save();

    
    try {
      fetch("http://127.0.0.1:7242/ingest/0c9924b9-03ee-47b2-821a-bc201b82c51d", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: "log_register_success",
          runId: "auth-debug",
          hypothesisId: "H2,H3",
          location: "authController.js:registerUser:success",
          message: "User registered successfully",
          data: {},
          timestamp: Date.now(),
        }),
      }).catch(() => {});
    } catch (_) {}
    

    req.flash('success', 'Registration successful. Please log in.');
    return res.status(201).redirect('/login');
  } catch (error) {
    console.error('Register error:', error);

    
    try {
      fetch("http://127.0.0.1:7242/ingest/0c9924b9-03ee-47b2-821a-bc201b82c51d", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: "log_register_exception",
          runId: "auth-debug",
          hypothesisId: "H2",
          location: "authController.js:registerUser:catch",
          message: "Exception in registerUser",
          data: { name: error?.name },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
    } catch (_) {}
    
    req.flash('error', 'Something went wrong while registering. Please try again.');
    return res.status(500).redirect('/register');
  }
};


exports.loginUser = async (req, res) => {
  try {
    
    try {
      fetch("http://127.0.0.1:7242/ingest/0c9924b9-03ee-47b2-821a-bc201b82c51d", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: "log_login_entry",
          runId: "auth-debug",
          hypothesisId: "H4,H5,H6",
          location: "authController.js:loginUser:entry",
          message: "Entered loginUser",
          data: { hasBody: !!req.body, keys: Object.keys(req.body || {}) },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
    } catch (_) {}
    
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      const errorMessages = errors.array().map((err) => err.msg);
      req.flash('error', errorMessages);

  
      try {
        fetch("http://127.0.0.1:7242/ingest/0c9924b9-03ee-47b2-821a-bc201b82c51d", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: "log_login_validation_fail",
            runId: "auth-debug",
            hypothesisId: "H4",
            location: "authController.js:loginUser:validation",
            message: "Login validation failed",
            data: { errorCount: errorMessages.length },
            timestamp: Date.now(),
          }),
        }).catch(() => {});
      } catch (_) {}
      

      return res.status(422).redirect('/login');
    }

    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      req.flash('error', 'Invalid email or password');

      try {
        fetch("http://127.0.0.1:7242/ingest/0c9924b9-03ee-47b2-821a-bc201b82c51d", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: "log_login_user_not_found",
            runId: "auth-debug",
            hypothesisId: "H5",
            location: "authController.js:loginUser:userNotFound",
            message: "Login failed: user not found",
            data: {},
            timestamp: Date.now(),
          }),
        }).catch(() => {});
      } catch (_) {}
      

      return res.status(400).redirect('/login');
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      req.flash('error', 'Invalid email or password');

      
      try {
        fetch("http://127.0.0.1:7242/ingest/0c9924b9-03ee-47b2-821a-bc201b82c51d", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: "log_login_password_mismatch",
            runId: "auth-debug",
            hypothesisId: "H5",
            location: "authController.js:loginUser:passwordMismatch",
            message: "Login failed: password mismatch",
            data: {},
            timestamp: Date.now(),
          }),
        }).catch(() => {});
      } catch (_) {}
      

      return res.status(400).redirect('/login');
    }

    
    const payload = {
      userId: user._id,
      role: user.role,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    
    user.accessToken = token;
    await user.save();


    req.session.user = {
      id: user._id,
      role: user.role,
      userName: user.userName,
      email: user.email,
    };

  
    res.cookie('token', token, {
      httpOnly: true,
      
      sameSite: 'lax',
      maxAge: 60 * 60 * 1000, // 1 hour
    });

  
    try {
      fetch("http://127.0.0.1:7242/ingest/0c9924b9-03ee-47b2-821a-bc201b82c51d", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: "log_login_success",
          runId: "auth-debug",
          hypothesisId: "H6",
          location: "authController.js:loginUser:success",
          message: "Login success, redirecting to dashboard",
          data: { hasSessionUser: !!req.session.user },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
    } catch (_) {}
    

    req.flash('success', 'Logged in successfully');
    return res.redirect('/dashboard');
  } catch (error) {
    console.error('Login error:', error);

  
    try {
      fetch("http://127.0.0.1:7242/ingest/0c9924b9-03ee-47b2-821a-bc201b82c51d", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: "log_login_exception",
          runId: "auth-debug",
          hypothesisId: "H6",
          location: "authController.js:loginUser:catch",
          message: "Exception in loginUser",
          data: { name: error?.name },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
    } catch (_) {}
    
    req.flash('error', 'Something went wrong while logging in. Please try again.');
    return res.status(500).redirect('/login');
  }
};


exports.logoutUser = (req, res) => {
  try {
    res.clearCookie('token');

    
    req.session.destroy((err) => {
      if (err) {
        console.error('Session destroy error:', err);
      }
      req.flash('success', 'Logged out successfully');
      return res.redirect('/login');
    });
  } catch (error) {
    console.error('Logout error:', error);
    req.flash('error', 'Something went wrong while logging out.');
    return res.redirect('/login');
  }
};