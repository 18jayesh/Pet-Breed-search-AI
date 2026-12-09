import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import {
  ensureDatabaseInitialized,
  getLastDbError,
  isDatabaseReady,
  query,
} from '../config/db.js';
import { config } from '../config/env.js';
import { ADMIN_COOKIE_NAME } from '../middlewares/authMiddleware.js';

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.').max(200),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required.'),
  newPassword: z
    .string()
    .min(10, 'New password must be at least 10 characters.')
    .max(128)
    .regex(/[A-Z]/, 'New password must include an uppercase letter.')
    .regex(/[a-z]/, 'New password must include a lowercase letter.')
    .regex(/[0-9]/, 'New password must include a number.'),
});

const updateAccountSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required to save changes.'),
  email: z.string().trim().email('Please enter a valid admin email address.').max(255),
  name: z.string().trim().min(2, 'Display name must be at least 2 characters.').max(120).optional(),
  newPassword: z
    .string()
    .optional()
    .refine(
      (val) =>
        !val ||
        (val.length >= 10 &&
          val.length <= 128 &&
          /[A-Z]/.test(val) &&
          /[a-z]/.test(val) &&
          /[0-9]/.test(val)),
      {
        message:
          'New password must be at least 10 characters and include uppercase, lowercase, and a number.',
      }
    ),
});

// Precomputed dummy hash to keep response timing uniform when email is unknown
const DUMMY_HASH = '$2a$12$CwTycUXWue0Thq9StjUM0uJ8uW7R3L0hN5U2e1dK9lQ0M8H1c8f9a';

function setAuthCookie(req, res, token) {
  const isHttps = config.cookieSecure || (config.nodeEnv === 'production' && Boolean(req.secure));
  res.cookie(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'lax',
    path: '/',
    maxAge: 12 * 60 * 60 * 1000, // 12 hours
  });
}

export async function loginAdmin(req, res, next) {
  try {
    const ready = await ensureDatabaseInitialized();
    if (!ready) {
      const reason = getLastDbError();
      return res.status(503).json({
        success: false,
        error: {
          code: 'DB_UNAVAILABLE',
          message: reason
            ? `PostgreSQL error: ${reason}. Check DATABASE_URL in backend/.env.`
            : 'PostgreSQL database is not connected. Start PostgreSQL and check DATABASE_URL in backend/.env.',
        },
      });
    }

    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid credentials payload.',
        },
      });
    }

    const email = parsed.data.email.toLowerCase();
    const { password } = parsed.data;

    const result = await query(
      `SELECT id, email, password_hash, name, role, failed_attempts, locked_until
       FROM admins
       WHERE email = $1 AND role = 'admin'
       LIMIT 1`,
      [email]
    );

    const admin = result.rows[0];

    if (!admin) {
      await bcrypt.compare(password, DUMMY_HASH);
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password.',
        },
      });
    }

    if (admin.locked_until && new Date(admin.locked_until) > new Date()) {
      const minutesLeft = Math.max(
        1,
        Math.ceil((new Date(admin.locked_until).getTime() - Date.now()) / 60000)
      );
      return res.status(429).json({
        success: false,
        error: {
          code: 'ACCOUNT_LOCKED',
          message: `Account temporarily locked due to repeated failed attempts. Try again in ${minutesLeft} minute(s).`,
        },
      });
    }

    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) {
      const nextAttempts = (admin.failed_attempts || 0) + 1;
      const shouldLock = nextAttempts >= 5;
      await query(
        `UPDATE admins
         SET failed_attempts = $1,
             locked_until = CASE WHEN $2 THEN NOW() + INTERVAL '15 minutes' ELSE NULL END,
             updated_at = NOW()
         WHERE id = $3`,
        [shouldLock ? 0 : nextAttempts, shouldLock, admin.id]
      );

      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_CREDENTIALS',
          message: shouldLock
            ? 'Too many failed attempts. Account locked for 15 minutes.'
            : 'Invalid email or password.',
        },
      });
    }

    await query(
      `UPDATE admins
       SET failed_attempts = 0, locked_until = NULL, last_login_at = NOW(), updated_at = NOW()
       WHERE id = $1`,
      [admin.id]
    );

    const token = jwt.sign(
      {
        sub: admin.id,
        email: admin.email,
        name: admin.name,
        role: 'admin',
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    setAuthCookie(req, res, token);

    return res.status(200).json({
      success: true,
      admin: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: 'admin',
      },
    });
  } catch (err) {
    return next(err);
  }
}

export function logoutAdmin(req, res) {
  const isHttps = config.cookieSecure || (config.nodeEnv === 'production' && Boolean(req.secure));
  res.clearCookie(ADMIN_COOKIE_NAME, {
    httpOnly: true,
    secure: isHttps,
    sameSite: 'lax',
    path: '/',
  });
  return res.status(200).json({ success: true });
}

export async function getAdminSessionStatus(req, res) {
  try {
    const cookieToken = req.cookies?.[ADMIN_COOKIE_NAME];
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;
    const token = cookieToken || bearerToken;

    if (!token) {
      return res.status(200).json({ success: true, authenticated: false, admin: null });
    }

    const decoded = jwt.verify(token, config.jwtSecret);
    if (!decoded || decoded.role !== 'admin') {
      return res.status(200).json({ success: true, authenticated: false, admin: null });
    }

    return res.status(200).json({
      success: true,
      authenticated: true,
      admin: {
        id: decoded.sub,
        email: decoded.email,
        name: decoded.name,
        role: 'admin',
      },
    });
  } catch {
    return res.status(200).json({ success: true, authenticated: false, admin: null });
  }
}

export async function getCurrentAdmin(req, res, next) {
  try {
    if (!isDatabaseReady()) {
      return res.status(503).json({
        success: false,
        error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' },
      });
    }
    const result = await query(
      'SELECT id, email, name, role, last_login_at FROM admins WHERE id = $1 AND role = $2 LIMIT 1',
      [req.admin.id, 'admin']
    );
    if (result.rowCount === 0) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Admin session not found.' },
      });
    }
    return res.status(200).json({ success: true, admin: result.rows[0] });
  } catch (err) {
    return next(err);
  }
}

export async function changeAdminPassword(req, res, next) {
  try {
    if (!isDatabaseReady()) {
      return res.status(503).json({
        success: false,
        error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' },
      });
    }

    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid password input.',
        },
      });
    }

    const { currentPassword, newPassword } = parsed.data;
    const result = await query('SELECT id, password_hash FROM admins WHERE id = $1 LIMIT 1', [
      req.admin.id,
    ]);

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Admin user not found.' },
      });
    }

    const match = await bcrypt.compare(currentPassword, result.rows[0].password_hash);
    if (!match) {
      return res.status(400).json({
        success: false,
        error: { code: 'WRONG_PASSWORD', message: 'Current password is incorrect.' },
      });
    }

    const newHash = await bcrypt.hash(newPassword, 12);
    await query('UPDATE admins SET password_hash = $1, updated_at = NOW() WHERE id = $2', [
      newHash,
      req.admin.id,
    ]);

    return res.status(200).json({ success: true, message: 'Password updated successfully.' });
  } catch (err) {
    return next(err);
  }
}

export async function updateAdminAccount(req, res, next) {
  try {
    if (!isDatabaseReady()) {
      return res.status(503).json({
        success: false,
        error: { code: 'DB_UNAVAILABLE', message: 'Database unavailable.' },
      });
    }

    const parsed = updateAccountSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message || 'Invalid account settings.',
        },
      });
    }

    const { currentPassword, email, name, newPassword } = parsed.data;
    const normalizedEmail = email.toLowerCase();

    const result = await query(
      'SELECT id, email, name, password_hash, role FROM admins WHERE id = $1 AND role = $2 LIMIT 1',
      [req.admin.id, 'admin']
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: 'Admin user not found.' },
      });
    }

    const admin = result.rows[0];
    const match = await bcrypt.compare(currentPassword, admin.password_hash);
    if (!match) {
      return res.status(400).json({
        success: false,
        error: { code: 'WRONG_PASSWORD', message: 'Current password is incorrect.' },
      });
    }

    const nextName = name ? name.trim() : admin.name;
    const nextHash = newPassword ? await bcrypt.hash(newPassword, 12) : admin.password_hash;

    const updated = await query(
      `UPDATE admins
       SET email = $1,
           name = $2,
           password_hash = $3,
           updated_at = NOW()
       WHERE id = $4 AND role = 'admin'
       RETURNING id, email, name, role`,
      [normalizedEmail, nextName, nextHash, admin.id]
    );

    const updatedAdmin = updated.rows[0];

    // Refresh JWT cookie with updated email/name so session stays valid immediately
    const token = jwt.sign(
      {
        sub: updatedAdmin.id,
        email: updatedAdmin.email,
        name: updatedAdmin.name,
        role: 'admin',
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );
    setAuthCookie(req, res, token);

    return res.status(200).json({
      success: true,
      admin: updatedAdmin,
      message: newPassword
        ? 'Admin email and password updated successfully.'
        : 'Admin account details updated successfully.',
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({
        success: false,
        error: { code: 'DUPLICATE_EMAIL', message: 'That admin email is already in use.' },
      });
    }
    return next(err);
  }
}
