import { z } from 'zod';

const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const bookingServiceSchema = z.object({
    service: z.string({ error: "El id del servicio es obligatorio" })
        .trim()
        .regex(objectIdRegex, "El id del servicio no es válido"),
    quantity: z.number({ error: "La cantidad debe ser un número" })
        .int("La cantidad debe ser un número entero")
        .min(1, "La cantidad debe ser al menos 1")
});

export const bookingSchema = z.object({
    clientName: z.string({ error: "El nombre del cliente es obligatorio" })
        .trim()
        .min(1, "El nombre del cliente es obligatorio"),
    clientEmail: z.string({ error: "El email del cliente es obligatorio" })
        .trim()
        .min(1, "El email del cliente es obligatorio")
        .regex(/^\S+@\S+\.\S+$/, "El email no es válido"),
    date: z.string({ error: "La fecha es obligatoria" })
        .trim()
        .refine((value) => !Number.isNaN(Date.parse(value)), "La fecha no es válida"),
    time: z.string({ error: "La hora es obligatoria" })
        .trim()
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "La hora debe tener formato HH:MM (por ejemplo 10:30)"),
    status: z.string({ error: "El estado debe ser un texto" })
        .trim()
        .min(1, "El estado no puede estar vacío")
        .optional(),
    services: z.array(bookingServiceSchema, { error: "Los servicios de la reserva son obligatorios" })
        .min(1, "La reserva debe tener al menos un servicio")
});

export const updateBookingSchema = bookingSchema.partial();
