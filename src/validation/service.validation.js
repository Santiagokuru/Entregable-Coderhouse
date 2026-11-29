import { z } from 'zod';

export const serviceSchema = z.object({
    name: z.string({ error: "El nombre es obligatorio" }).trim().min(1, "El nombre es obligatorio"),
    descripcion: z.string({ error: "La descripción es obligatoria" }).trim().min(1, "La descripción es obligatoria"),
    precio: z.number({ error: "El precio debe ser un número" }).positive("El precio tiene que ser mayor a 0"),
    tiempo: z.number({ error: "La duración debe ser un número" }).positive("La duración tiene que ser mayor a 0"),
    categoria: z.string({ error: "La categoría es obligatoria" }).trim().min(1, "La categoría es obligatoria")
})


export const updateServiceSchema = serviceSchema.partial();