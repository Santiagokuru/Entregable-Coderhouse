import HttpError from "./HttpError.js";

export default function handleError(res, error) {
    if (error instanceof HttpError) {
        console.log(`[${error.status}] ${error.message}`)
        return res.status(error.status).json({ status: "error", message: error.message })
    }

    if (error.name === "ValidationError") {
        const messages = Object.values(error.errors ?? {}).map((fieldError) => fieldError.message)
        const message = messages.length > 0 ? messages.join(", ") : error.message
        console.log(`[400] ${message}`)
        return res.status(400).json({ status: "error", message })
    }
    if (error.name === "CastError") {
        console.log(`[400] ${error.message}`)
        return res.status(400).json({ status: "error", message: `Valor invalido en el campo "${error.path}"` })
    }

    console.error(error)
    return res.status(500).json({ status: "error", message: "Error interno del servidor" })
}
