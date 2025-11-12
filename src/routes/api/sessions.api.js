import { Router } from "express";
import passport from "passport";
import { User } from "../../models/users.model.js";
import { generateToken } from "../../utils/jwt.js";
import { isValidPassword } from "../../utils/bcrypt.js";

const router = Router();

// Login con jwt
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ message: "Usuario no encontrado" });

  if (!isValidPassword(user, password))
    return res.status(400).json({ message: "Contraseña incorrecta" });

  const token = generateToken(user);
  res.json({ message: "Login exitoso", token });
});

router.get(
  "/current",
  passport.authenticate("jwt", { session: false }),
  (req, res) => {
    res.json({
      message: "Usuario autenticado correctamente",
      user: {
        id: req.user._id,
        first_name: req.user.first_name,
        last_name: req.user.last_name,
        email: req.user.email,
        role: req.user.role,
      },
    });
  }
);

export default router;
