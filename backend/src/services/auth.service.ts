import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { prisma } from '../db.js';
import { config } from '../config.js';
import type { Role } from '@prisma/client';
import type { JwtPayload } from '../types.js';

const SALT_ROUNDS = 10;

function determineRole(username: string): Role {
  const lowerUsername = username.toLowerCase();
  if (lowerUsername === 'admin') return 'admin';
  if (lowerUsername === 'никита' || lowerUsername === 'nikita') return 'nikita';
  return 'survivor';
}

export async function login(username: string, password: string): Promise<{ token: string; user: JwtPayload } | null> {
  let user = await prisma.user.findUnique({ where: { username } });

  if (user) {
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return null;
  } else {
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const role = determineRole(username);
    user = await prisma.user.create({
      data: { username, passwordHash, role },
    });
  }

  const payload: JwtPayload = {
    userId: user.id,
    username: user.username,
    role: user.role,
  };

  const token = jwt.sign(payload, config.JWT_SECRET, { expiresIn: '7d' });
  return { token, user: payload };
}

export async function getMe(userId: string) {
  return prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, username: true, role: true },
  });
}
