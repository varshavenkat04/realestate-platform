import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { registerUser } from "../services/auth.service.js";

const registerSchema = z.object({
  name: z.string().trim().min(2),
  email: z.email(),
  password: z.string().min(8),
});

export async function register(req: Request, res: Response) {
  const result = registerSchema.safeParse(req.body);
  if (!result.success) {
    return res.status(400).json({ errors: result.error.issues });
  }

  const { name, email, password } = result.data;
  try {
    const user = await registerUser(name, email.toLowerCase(), password);
    return res.status(201).json(user);
  } catch (err) {
    if (typeof err === "object" && err !== null && "code" in err && err.code === "P2002") {
      return res.status(409).json({ message: "Email already registered" });
    }
    throw err;
  }
}