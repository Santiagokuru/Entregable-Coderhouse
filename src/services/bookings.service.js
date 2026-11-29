import BookingRepository from "../repositories/bookings.repository.js";
import ServiceRepository from "../repositories/services.repository.js";
import HttpError from "../utils/HttpError.js";

export default class BookingService {
    constructor(bookings = new BookingRepository(), services = new ServiceRepository()) {
        this.bookings = bookings;
        this.services = services;
    }

    async #validateServices(bookingServices) {
        const uniqueIds = [...new Set(bookingServices.map((item) => String(item.service)))]
        await Promise.all(uniqueIds.map(async (id) => {
            const service = await this.services.getServiceById(id)
            if (!service) {
                throw new HttpError(`El servicio "${id}" no existe`, 400)
            }
        }))
    }

    async getBookings() {
        const bookings = await this.bookings.getBookings()
        if (bookings.length === 0) {
            throw new HttpError("Reservas no encontradas", 404)
        }
        return bookings
    }

    async getBookingById(id) {
        const booking = await this.bookings.getBookingById(id)
        if (!booking) {
            throw new HttpError("Reserva no encontrada", 404)
        }
        return booking
    }

    async createBooking(data) {
        await this.#validateServices(data.services)
        return await this.bookings.createBooking(data)
    }

    async updateBooking(id, bookingUpdate) {
        if (!id) {
            throw new HttpError("No se encuentra la reserva para actualizar, ingresar id valido", 400)
        }
        if (bookingUpdate.services !== undefined) {
            await this.#validateServices(bookingUpdate.services)
        }
        const booking = await this.bookings.updateBooking(id, bookingUpdate)
        if (!booking) {
            throw new HttpError("Reserva no encontrada", 404)
        }
        return booking
    }

    async deleteBooking(id) {
        if (!id) {
            throw new HttpError("No se encuentra la reserva para eliminar, ingresar id valido", 400)
        }
        const booking = await this.bookings.deleteBooking(id)
        if (!booking) {
            throw new HttpError("Reserva no encontrada", 404)
        }
        return booking
    }

}
