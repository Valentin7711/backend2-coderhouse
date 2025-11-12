import { Router } from "express";
const router = Router();

function auth(req, res, next) {
  if (!req.session.user) return res.redirect("/users/login");
  next();
}

router.get("/", auth, (req, res) => {
  const user = req.session.user;
  res.render("products", {
    user,
    isAdmin: user.role === "admin",
  });
});

export default router;
