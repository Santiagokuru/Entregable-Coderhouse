import express from "express";
import bookingRouter from "./routes/bookings.router.js"
import serviceRouter from "./routes/services.router.js"
import configureHandlebars from "./config/handlebars.js"
import path from "path";
import { fileURLToPath } from "url";
import viewRouter from "./routes/view.router.js";

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const app = express()

app.use(express.json());
app.use(express.static(path.join(__dirname, "./public")))

configureHandlebars(app, __dirname)

app.use("/", viewRouter)
app.use("/api/services", serviceRouter)
app.use("/api/bookings", bookingRouter)

export default app
