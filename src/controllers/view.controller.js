import ServiceService from "../services/services.service.js";
import BookingService from "../services/bookings.service.js";

const servicesServices = new ServiceService();
const bookingsServices = new BookingService();

// Los services lanzan 404 cuando no hay datos; en una vista eso es una lista vacia, no un error
const orEmpty = async (promise) => {
    try {
        return await promise
    } catch (error) {
        if (error.status === 404) return []
        throw error
    }
}

class ViewController{
    static async getServices(req, res, next){
        try{
            const services = await orEmpty(servicesServices.getServices())
            // El DAO ya devuelve objetos planos (.lean()), Handlebars los puede leer directo
            res.render("services", { title: "Servicios", services })
        }catch(error){
            next(error)
        }
    }

    static async getBookings(req, res, next){
        try{
            const bookings = await orEmpty(bookingsServices.getBookings())

            // Las reservas guardan solo el id del servicio: se busca el nombre para mostrarlo
            const allServices = await orEmpty(servicesServices.getServices())
            const serviceNames = new Map(allServices.map((s) => [String(s._id), s.name]))

            const bookingsView = bookings.map((booking) => {
                const data = booking.toObject()
                return {
                    ...data,
                    date: data.date.toISOString().slice(0, 10),
                    services: data.services.map((item) => ({
                        name: serviceNames.get(String(item.service)) ?? "Servicio eliminado",
                        quantity: item.quantity
                    }))
                }
            })

            res.render("bookings", { title: "Reservas", bookings: bookingsView })
        }catch(error){
            next(error)
        }
    }
}

export default ViewController
