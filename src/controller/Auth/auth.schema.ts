import { email, z } from "zod";

export const registerSchema = z.object({
  email: z.email(),
  name: z.string().min(3).max(12),
  password: z.string().min(6),
});
