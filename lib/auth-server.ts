import jwt from "jsonwebtoken"
import bcrypt from "bcryptjs"

function jwtSecret(): string {
  const secret = process.env.JWT_SECRET || process.env.SESSION_SECRET
  if (!secret) throw new Error("JWT_SECRET ou SESSION_SECRET não configurado")
  return secret
}
const JWT_EXPIRY = "30d"

export interface JWTPayload {
  userId: string
  email: string
  role?: string
  iat?: number
  exp?: number
}

export function signJWT(payload: { userId: string; email: string; role?: string }): string {
  return jwt.sign(payload, jwtSecret(), { expiresIn: JWT_EXPIRY, algorithm: "HS256" })
}

export function verifyJWT(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, jwtSecret(), { algorithms: ["HS256"] }) as JWTPayload
  } catch {
    return null
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export const COOKIE_NAME = "qrflow_token"

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: 30 * 24 * 60 * 60,
  path: "/",
}
