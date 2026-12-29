import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .email("Informe um e-mail válido.")
  .max(254, "O e-mail deve ter no máximo 254 caracteres.")
  .transform((email) => email.toLowerCase());

const passwordSchema = z
  .string()
  .max(256, "A senha deve ter no máximo 256 caracteres.")
  .min(1, "Informe sua senha.")
  .refine((password) => new TextEncoder().encode(password).length <= 72, {
    message: "A senha deve ter no máximo 72 bytes.",
  });

const phoneSchema = z
  .string()
  .trim()
  .max(30, "O telefone deve ter no máximo 30 caracteres.")
  .refine(
    (telefone) =>
      telefone === "" ||
      (/^\+?[\d\s().-]{7,30}$/.test(telefone) &&
        (telefone.match(/\d/g)?.length ?? 0) >= 7 &&
        (telefone.match(/\d/g)?.length ?? 0) <= 15),
    "Informe um telefone válido, com 7 a 15 dígitos.",
  )
  .optional()
  .transform((telefone) => (telefone ? telefone : undefined));

export const registerSchema = z.object({
  nome: z.string().trim().min(2, "Informe seu nome.").max(100),
  email: emailSchema,
  telefone: phoneSchema,
  senha: passwordSchema.refine((password) => password.length >= 12, {
    message: "A senha deve ter pelo menos 12 caracteres.",
  }),
}).strict();

export const registerFormSchema = registerSchema
  .extend({
    confirmarSenha: z.string().max(256, "A confirmação deve ter no máximo 256 caracteres."),
  })
  .strict()
  .refine((data) => data.senha === data.confirmarSenha, {
    message: "As senhas não conferem.",
    path: ["confirmarSenha"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  senha: passwordSchema,
}).strict();

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
