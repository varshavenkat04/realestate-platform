import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../config/prisma.js";

export async function registerUser(name: string, email: string, password: string) {
  const passwordHash = await bcrypt.hash(password, 10);
  return prisma.user.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true },
  });
}

export async function loginUser(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return null;

  const session = await prisma.refreshToken.create({
    data: { userId: user.id, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
  });

  return {
    accessToken: jwt.sign({ sub: user.id }, process.env.JWT_ACCESS_SECRET!, { expiresIn: "15m" }),
    refreshToken: jwt.sign({ sub: user.id, jti: session.id }, process.env.JWT_REFRESH_SECRET!, { expiresIn: "7d" }),
  };
}