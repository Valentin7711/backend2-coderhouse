import passport from "passport";
import local from "passport-local";
import GitHubStrategy from "passport-github2";
import bcrypt from "bcrypt";
import { User } from "../models/users.model.js";

const LocalStrategy = local.Strategy;

//Función para hashear contraseñas
const createHash = password => bcrypt.hashSync(password, bcrypt.genSaltSync(10));
const isValidPassword = (user, password) => bcrypt.compareSync(password, user.password);

export const initializePassport = () => {

  //Estrategia de registro local
  passport.use("register", new LocalStrategy(
    { passReqToCallback: true, usernameField: "email" },
    async (req, email, password, done) => {
      try {
        const { first_name, last_name } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return done(null, false, { message: "El usuario ya existe" });

        let role = "usuario";
        if (email === "adminCoder@coder.com" && password === "admin123") role = "admin";

        const hashedPassword = createHash(password);
        const newUser = await User.create({ first_name, last_name, email, password: hashedPassword, role });
        return done(null, newUser);
      } catch (err) {
        return done("Error al registrar usuario: " + err);
      }
    }
  ));

  //Estrategia de login local
  passport.use("login", new LocalStrategy(
    { usernameField: "email" },
    async (email, password, done) => {
      try {
        const user = await User.findOne({ email });
        if (!user) return done(null, false, { message: "Usuario no encontrado" });
        if (!isValidPassword(user, password)) return done(null, false, { message: "Contraseña incorrecta" });
        return done(null, user);
      } catch (err) {
        return done("Error al intentar loguearse: " + err);
      }
    }
  ));

  //Serialización del usuario
  passport.serializeUser((user, done) => {
    done(null, user._id);
  });

  passport.deserializeUser(async (id, done) => {
    const user = await User.findById(id);
    done(null, user);
  });
};
