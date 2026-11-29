import ServiceRepository from "../repositories/services.repository.js";
import HttpError from "../utils/HttpError.js";

export default class ServiceService {
    constructor(services = new ServiceRepository()) {
        this.services = services;
    }

    async getServices(query = {}) {
        const { categoria, page = 1, limit = 10, sort } = query;

        const filter = {};
        if (categoria) {
            filter.categoria = String(categoria).trim().toLowerCase()
        }

        const currentPage = Number(page)
        const pageLimit = Number(limit)

        if (
            !Number.isInteger(currentPage) ||
            !Number.isInteger(pageLimit) ||
            currentPage < 1 ||
            pageLimit < 1 ||
            pageLimit > 100
        ) {
            throw new HttpError("Los valores de page y limit deben ser enteros positivos, y limit no puede ser mayor a 100", 400)
        }

        const skip = (currentPage - 1) * pageLimit;
        let sortOption = {};
        if (sort === "asc") {
            sortOption = { precio: 1 }
        }
        if (sort === "desc") {
            sortOption = { precio: -1 }
        }

        const result = await this.services.getServices(filter, sortOption, skip, pageLimit)

        if (result.docs.length === 0) {
            throw new HttpError("Servicios no encontrados", 404)
        }

        const totalPages = Math.ceil(result.totalDocs / pageLimit)
        return {
            payload: result.docs,
            totalDocs: result.totalDocs,
            totalPages,
            page: currentPage,
            prevPage: currentPage > 1 ? currentPage - 1 : null,
            nextPage: currentPage < totalPages ? currentPage + 1 : null,
            hasPrevPage: currentPage > 1,
            hasNextPage: currentPage < totalPages
        }
    }

    async getServiceById(id) {
        const service = await this.services.getServiceById(id)
        if (!service) {
            throw new HttpError("No se encuentra el servicio.", 404)
        }
        return service
    }

    async createService(data) {
        return await this.services.createService(data)
    }

    async updateService(id, serviceUpdate) {
        if (!id) {
            throw new HttpError("No se encuentra el servicio para actualizar, ingresar id valido", 400)
        }
        const service = await this.services.updateService(id, serviceUpdate)
        if (!service) {
            throw new HttpError("No se encuentra el servicio para actualizar", 404)
        }
        return service
    }

    async deleteService(id) {
        if (!id) {
            throw new HttpError("No se encuentra el servicio para eliminar, ingresar id valido", 400)
        }
        const service = await this.services.deleteService(id)
        if (!service) {
            throw new HttpError("No se encuentra el servicio para eliminar", 404)
        }
        return service
    }

}
