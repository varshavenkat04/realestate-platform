import type { Request, Response } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { registerUser, loginUser } from "../services/auth.service.js";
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
const loginSchema = z.object({ email: z.email(), password: z.string().min(1) });

export async function login(req: Request, res: Response) {
  const result = loginSchema.safeParse(req.body);
  if (!result.success) return res.status(400).json({ errors: result.error.issues });

  const tokens = await loginUser(result.data.email.toLowerCase(), result.data.password);
  if (!tokens) return res.status(401).json({ message: "Invalid email or password" });

  res.cookie("refreshToken", tokens.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api/auth",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  return res.json({ accessToken: tokens.accessToken });
}