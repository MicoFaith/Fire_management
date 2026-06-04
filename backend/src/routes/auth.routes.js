import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { body, validationResult } from 'express-validator';
import prisma from '../../shared/lib/prisma.js';
import { signToken } from '../../shared/lib/jwt.js';
import { authenticate } from '../../shared/middleware/auth.js';
import { toUserResponse } from '../../shared/utils/userDto.js';
import {
  sendVerificationEmail,
  sendPasswordResetEmail,
  buildVerificationUrl,
  smtpReady,
} from '../../shared/lib/email.js';
import { authRateLimit } from '../../shared/middleware/security.js';

const router = Router();
const REQUIRE_VERIFICATION = process.env.REQUIRE_EMAIL_VERIFICATION !== 'false';

const registerRules = [
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
];

function createVerificationToken() {
  return {
    token: crypto.randomBytes(32).toString('hex'),
    expiry: new Date(Date.now() + 24 * 60 * 60 * 1000),
  };
}

router.post('/register', authRateLimit, registerRules, async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { firstName, lastName, email, password, role } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email already registered' });
    }

    const { token: verificationToken, expiry: verificationTokenExpiry } = createVerificationToken();
    const passwordHash = await bcrypt.hash(password, 12);

    const user = await prisma.user.create({
      data: {
        firstName,
        lastName,
        email,
        passwordHash,
        role: role === 'ADMIN' || role === 'INSPECTOR' ? role : 'USER',
        emailVerified: false,
        verificationToken,
        verificationTokenExpiry,
      },
    });

    const emailResult = await sendVerificationEmail(user, verificationToken);
    const verificationLink = buildVerificationUrl(verificationToken);

    if (emailResult.sent) {
      console.log(`[register] Verification email sent to ${email}`);
    } else {
      console.warn(`[register] Email not sent to ${email} — use this link:\n${verificationLink}`);
    }

    res.status(201).json({
      success: true,
      message: emailResult.sent
        ? 'Registration successful. Check your email and click the verification link.'
        : 'Registration successful. Email could not be sent — use the verification link shown below.',
      data: {
        user: toUserResponse(user),
        emailSent: emailResult.sent,
        ...(!emailResult.sent && { verificationLink }),
      },
    });
  } catch (err) {
    console.error('[register]', err);
    res.status(500).json({ success: false, message: 'Registration failed. Please try again.' });
  }
});

async function verifyEmailToken(rawToken, res) {
  const token = String(rawToken || '').trim();
  if (!token) {
    return res.status(400).json({ success: false, message: 'Verification token is required' });
  }

  const user = await prisma.user.findFirst({
    where: { verificationToken: token },
  });

  if (!user) {
    return res.status(400).json({
      success: false,
      message: 'This verification link is no longer valid. Sign in and resend verification, or register again.',
      code: 'INVALID_TOKEN',
    });
  }

  if (user.emailVerified) {
    return res.json({
      success: true,
      message: 'Email already verified. You can sign in.',
      data: { email: user.email },
    });
  }

  if (!user.verificationTokenExpiry || user.verificationTokenExpiry < new Date()) {
    return res.status(400).json({
      success: false,
      message: 'Verification link has expired. Sign in and resend verification, or register again.',
      code: 'TOKEN_EXPIRED',
    });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerified: true },
  });

  return res.json({
    success: true,
    message: 'Email verified successfully. You can now sign in.',
    data: { email: user.email },
  });
}

router.get('/verify-email', (req, res) => verifyEmailToken(req.query.token, res));

router.post('/verify-email', [
  body('token').trim().notEmpty(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }
  return verifyEmailToken(req.body.token, res);
});

router.post('/resend-verification', [
  body('email').isEmail().normalizeEmail(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const user = await prisma.user.findUnique({ where: { email: req.body.email } });
  if (!user) {
    return res.json({ success: true, message: 'If the account exists, a verification email was sent' });
  }

  if (user.emailVerified) {
    return res.json({ success: true, message: 'Email is already verified' });
  }

  const { token, expiry } = createVerificationToken();
  await prisma.user.update({
    where: { id: user.id },
    data: { verificationToken: token, verificationTokenExpiry: expiry },
  });

  const emailResult = await sendVerificationEmail(user, token);
  const verificationLink = buildVerificationUrl(token);

  if (!emailResult.sent) {
    console.warn(`[resend] Email not sent to ${user.email} — use:\n${verificationLink}`);
  }

  res.json({
    success: true,
    message: emailResult.sent
      ? 'Verification email sent. Check your inbox and spam folder.'
      : 'Email could not be sent. Ask an administrator or check server logs for the verification link.',
    data: {
      emailSent: emailResult.sent,
      ...(!emailResult.sent && { verificationLink }),
    },
  });
});

router.post('/login', authRateLimit, [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  if (REQUIRE_VERIFICATION && !user.emailVerified) {
    return res.status(403).json({
      success: false,
      message: 'Please verify your email before signing in',
      code: 'EMAIL_NOT_VERIFIED',
    });
  }

  const token = signToken({ id: user.id, email: user.email, role: user.role });
  res.json({
    success: true,
    message: 'Login successful',
    data: { user: toUserResponse(user), token },
  });
});

router.post('/logout', authenticate, (_req, res) => {
  res.json({ success: true, message: 'Logged out successfully' });
});

router.get('/validate', authenticate, (req, res) => {
  res.json({ success: true, data: { valid: true, user: req.user } });
});

router.get('/smtp-status', (_req, res) => {
  res.json({
    success: true,
    data: {
      configured: smtpReady(),
      host: process.env.SMTP_HOST || null,
    },
  });
});

router.post('/forgot-password', [
  body('email').isEmail().normalizeEmail(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const user = await prisma.user.findUnique({ where: { email: req.body.email } });
  if (!user) {
    return res.json({ success: true, message: 'If the email exists, a reset link has been sent' });
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  await prisma.passwordResetToken.updateMany({
    where: { userId: user.id, used: false },
    data: { used: true },
  });
  await prisma.passwordResetToken.create({
    data: {
      token: resetToken,
      userId: user.id,
      expiresAt: new Date(Date.now() + 3600000),
    },
  });

  await sendPasswordResetEmail(user, resetToken);

  res.json({
    success: true,
    message: smtpReady()
      ? 'Password reset link sent to your email'
      : 'Password reset initiated (check server logs — SMTP not configured)',
  });
});

router.post('/reset-password', [
  body('resetToken').notEmpty(),
  body('newPassword').isLength({ min: 8 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const record = await prisma.passwordResetToken.findFirst({
    where: {
      token: req.body.resetToken,
      used: false,
      expiresAt: { gt: new Date() },
    },
    include: { user: true },
  });

  if (!record) {
    return res.status(400).json({ success: false, message: 'Invalid or expired reset token' });
  }

  const passwordHash = await bcrypt.hash(req.body.newPassword, 12);
  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.update({
      where: { id: record.id },
      data: { used: true },
    }),
  ]);

  res.json({ success: true, message: 'Password reset successful' });
});

export default router;
