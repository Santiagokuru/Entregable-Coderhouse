import http from "http";
import app from "./app.js"
import config from "./config/config.js";
import { connectDB } from "./config/database.config.js";
import { Server } from "socket.io";
import { serviceModel } from "./daos/models/service.models.js";

const PORT = config.port || 8080

const startServer = async () => {
    await connectDB();

    const server = http.createServer(app)
    const io = new Server(server)

    // Al conectarse, cada cliente recibe la lista actual de servicios
    io.on("connection", async (socket) => {
        console.log("Cliente socket conectado", socket.id)
        try {
            const services = await serviceModel.find().lean()
            socket.emit("services_updated", services)
        } catch (error) {
            console.error("Error al enviar los servicios por socket (" + error + ")")
        }
    })

    // Cada cambio en la coleccion (alta, modificacion o baja) se reenvia a todos los clientes.
    // Change streams requieren un replica set (MongoDB Atlas lo es).
    serviceModel.watch()
        .on("change", async () => {
            try {
                const services = await serviceModel.find().lean()
                io.emit("services_updated", services)
            } catch (error) {
                console.error("Error al emitir los servicios por socket (" + error + ")")
            }
        })
        .on("error", (error) => {
            console.error("Error en el change stream de services (" + error + ")")
        })

    server.listen(PORT, () => {
        console.log("Servidor escuchando en localhost " + PORT)
    })
}

startServer().catch((error) => {
    console.error("Error al inciar  el server ("+ error + ")")
})
