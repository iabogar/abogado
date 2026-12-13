import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

/**
 * El secreto JWT es OBLIGATORIO. Si falta, la app falla en vez de usar un
 * valor por defecto (un valor por defecto en un repo público permite
 * falsificar tokens).
 */
function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      "JWT_SECRET no está configurado o es muy corto (mínimo 32 caracteres). Configúralo en Vercel → Settings → Environment Variables."
    );
  }
  return secret;
}

export interface TokenPayload {
  id: string;
  email: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
  if (!hashedPassword) return false;
  return bcrypt.compare(password, hashedPassword);
}

export function generateToken(abogadoId: string, email: string): string {
  return jwt.sign({ id: String(abogadoId), email }, getJwtSecret(), {
    expiresIn: "7d",
    algorithm: "HS256",
  });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] }) as TokenPayload;
    if (!decoded?.id) return null;
    return { id: String(decoded.id), email: decoded.email };
  } catch {
    return null;
  }
}

export function getTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null;
  return authHeader.substring(7).trim() || null;
}
