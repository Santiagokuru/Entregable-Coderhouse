import { serviceModel } from "./models/service.models.js";

class ServiceDaos {
    
    async getServices(filter, sort, skip, limit) {
        const [docs, totalDocs] = await Promise.all([
            serviceModel.find(filter).sort(sort).skip(skip).limit(limit).lean(),
            serviceModel.countDocuments(filter)
        ])
        return { docs, totalDocs };
    }

    async getServiceById(id) {
        return await serviceModel.findById(id).lean();
    }

    async createService(data) {
        return await serviceModel.create(data);
    }

    async updateService(id, data) {
        const changes = { ...data }
        delete changes._id
        delete changes.id

        return await serviceModel.findByIdAndUpdate(id, changes, {
            new: true,
            runValidators: true
        })
    }

    async deleteService(id) {
        return await serviceModel.findByIdAndDelete(id);
    }
}

export default ServiceDaos

//const obj = new ServiceDaos();

