import { Router } from "express";
import passport from "passport";

const router = Router();

//login
router.get("/login", (req, res) => {
  res.render("login");
});

//registro
router.get("/register", (req, res) => {
  res.render("register");
});

//(POST)
router.post("/register", passport.authenticate("register", {
  failureRedirect: "/users/failregister"
}), (req, res) => {
  res.redirect("/users/login");
});

router.get("/failregister", (req, res) => {
  res.send("❌ Error en el registro");
});

// Login (POST)
router.post("/login", passport.authenticate("login", {
  failureRedirect: "/users/faillogin"
}), (req, res) => {
  req.session.user = {
    name: `${req.user.first_name} ${req.user.last_name}`,
    email: req.user.email,
    role: req.user.role
  };
  res.redirect("/products");
});

router.get("/faillogin", (req, res) => {
  res.send("❌ Error en el login");
});

router.get("/logout", (req, res) => {
  req.session.destroy();
  res.redirect("/users/login");
});

export default router;
