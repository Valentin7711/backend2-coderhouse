import express from "express";
import session from "express-session";
import MongoStore from "connect-mongo";
import handlebars from "express-handlebars";
import mongoose from "mongoose";
import path from "path";
import { fileURLToPath } from "url";
import passport from "passport";
import dotenv from "dotenv";

import usersRouter from "./routes/users.router.js";
import productsRouter from "./routes/products.router.js";
import usersApiRouter from "./routes/api/users.api.js";
import sessionsApiRouter from "./routes/api/sessions.api.js";
import { initializePassport } from "./config/passport.config.js";
import jwtPassport from "./config/passport.jwt.config.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

//MongoDB
await mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log("✅ Conectado a MongoDB"))
  .catch(err => console.error("❌ Error al conectar a MongoDB:", err));

  
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

// Sesiones
app.use(session({
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGO_URL,
    ttl: 3600,
  }),
}));

// Handlebars
app.engine("handlebars", handlebars.engine());
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "handlebars");

// Passport
initializePassport();
app.use(passport.initialize());
app.use(passport.session());
app.use(jwtPassport.initialize());

// Rutas
app.use("/users", usersRouter);
app.use("/products", productsRouter);
app.use("/api/users", usersApiRouter);
app.use("/api/sessions", sessionsApiRouter);

// Ruta base
app.get("/", (req, res) => res.redirect("/users/login"));

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`🚀 Servidor en puerto ${PORT}`));
