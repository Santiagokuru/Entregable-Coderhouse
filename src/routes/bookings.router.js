import { Router } from "express";
import { routingDetector } from "../middlewares/routingDetector.js";
import { getBookings, getBookingById, createBooking, updateBooking, deleteBooking } from "../controllers/bookings.controller.js";
import { validateBody } from "../middlewares/validate.middleware.js";
import { bookingSchema, updateBookingSchema } from "../validation/booking.validation.js";

const router = Router();

// ENDPOINTS PARA LAS RESERVAS

router.get("/", routingDetector, getBookings)

router.get("/:bid", routingDetector, getBookingById)

router.post("/", routingDetector, validateBody(bookingSchema), createBooking)

router.put("/:bid", routingDetector, validateBody(updateBookingSchema), updateBooking)

router.delete("/:bid", routingDetector, deleteBooking)

export default router;
