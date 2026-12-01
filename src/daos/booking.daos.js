import { bookingModel } from "./models/booking.model.js";

const populateServices = {
    path: "services.service",
    select: "name precio tiempo descripcion categoria"
}

class BookingDaos {
    async getBookings() {
        return await bookingModel.find().populate(populateServices);
    }

    async getBookingById(id) {
        return await bookingModel.findById(id).populate(populateServices);
    }

    async createBooking(data) {
        const booking = await bookingModel.create(data);
        return await booking.populate(populateServices);
    }

    async updateBooking(id, data) {
        const changes = { ...data }
        delete changes._id
        delete changes.id

        return await bookingModel.findByIdAndUpdate(id, changes, {
            new: true,
            runValidators: true
        }).populate(populateServices)
    }

    async deleteBooking(id) {
        return await bookingModel.findByIdAndDelete(id).populate(populateServices);
    }
}

export default BookingDaos
