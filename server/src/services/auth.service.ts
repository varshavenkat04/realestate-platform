import bcrypt from "bcryptjs";
import { prisma } from "../config/prisma.js";

export async function registerUser(name: string, email: string, password: string) {
  const passwordHash = await bcrypt.hash(password, 10);
  return prisma.user.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true },
  });
}