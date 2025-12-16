import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

export function generateToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '8h' });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (e) {
    return null;
  }
}

export async function checkAdminCredentials(email, password) {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminHash = process.env.ADMIN_PASSWORD_HASH;
  
  if (!adminEmail || !adminHash) return false;
  if (email !== adminEmail) return false;
  
  const match = await bcrypt.compare(password, adminHash);
  return match;
}