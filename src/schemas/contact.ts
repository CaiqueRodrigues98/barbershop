import { z } from "zod";

export const contactMessageSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome.").max(80),
  email: z.string().trim().email("Informe um e-mail válido.").max(254),
  mensagem: z.string().trim().min(10, "Escreva uma mensagem com pelo menos 10 caracteres.").max(1500),
}).strict();
