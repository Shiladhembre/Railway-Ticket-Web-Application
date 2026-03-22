module.exports = (req, res, next) => {
  const role = req.session?.user?.role;

  if (role !== "admin") {
    req.flash("error", "Admin access required.");
    return res.redirect("/dashboard");
  }

  return next();
};
