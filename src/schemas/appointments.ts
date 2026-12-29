import { z } from "zod";

const dateOnlySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Informe uma data válida.")
  .refine((value) => {
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (
      date.getUTCFullYear() === year &&
      date.getUTCMonth() === month - 1 &&
      date.getUTCDate() === day
    );
  }, "Informe uma data válida.");

export const availabilityQuerySchema = z.object({
  serviceId: z.string().min(1).max(64),
  barberId: z.string().min(1).max(64),
  date: dateOnlySchema,
}).strict();

export const createAppointmentSchema = z.object({
  serviceId: z.string().min(1).max(64),
  barberId: z.string().min(1).max(64),
  inicio: z.iso.datetime({ offset: true }),
}).strict();

export type AvailabilityQuery = z.infer<typeof availabilityQuerySchema>;
export type CreateAppointmentInput = z.infer<typeof createAppointmentSchema>;
