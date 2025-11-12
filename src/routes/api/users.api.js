import { Router } from "express";
import { User } from "../../models/users.model.js";

const router = Router();

// listar todos los usuarios
router.get("/", async (req, res) => {
  try {
    const users = await User.find();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// para crear usuario nuevo
router.post("/", async (req, res) => {
  try {
    const { first_name, last_name, email, password, age, role } = req.body;
    const exist = await User.findOne({ email });
    if (exist) return res.status(400).json({ message: "Usuario ya existe" });

    const hashedPassword = createHash(password);
    const user = await User.create({
      first_name,
      last_name,
      email,
      age,
      password: hashedPassword,
      role
    });

    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// para eliminar usuario
router.delete("/:id", async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Usuario eliminado" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
