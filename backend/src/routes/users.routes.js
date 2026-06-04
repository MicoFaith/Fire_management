import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { body, validationResult } from 'express-validator';
import prisma from '../../shared/lib/prisma.js';
import { authenticate, authorize } from '../../shared/middleware/auth.js';
import { toUserResponse } from '../../shared/utils/userDto.js';
import { parsePagination, paginatedJson } from '../../shared/utils/pagination.js';

const router = Router();

router.get('/profile', authenticate, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, data: toUserResponse(user) });
});

router.put('/profile', authenticate, [
  body('firstName').optional().trim().notEmpty(),
  body('lastName').optional().trim().notEmpty(),
  body('email').optional().isEmail().normalizeEmail(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { firstName, lastName, email } = req.body;
  if (email) {
    const dup = await prisma.user.findFirst({
      where: { email, NOT: { id: req.user.id } },
    });
    if (dup) return res.status(409).json({ success: false, message: 'Email already in use' });
  }

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: {
      ...(firstName && { firstName }),
      ...(lastName && { lastName }),
      ...(email && { email }),
    },
  });

  res.json({ success: true, data: toUserResponse(user) });
});

router.put('/change-password', authenticate, [
  body('currentPassword').notEmpty(),
  body('newPassword').isLength({ min: 8 }),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!(await bcrypt.compare(req.body.currentPassword, user.passwordHash))) {
    return res.status(400).json({ success: false, message: 'Current password is incorrect' });
  }

  const passwordHash = await bcrypt.hash(req.body.newPassword, 12);
  await prisma.user.update({ where: { id: req.user.id }, data: { passwordHash } });
  res.json({ success: true, message: 'Password changed successfully' });
});

router.get('/', authenticate, authorize('ADMIN'), async (req, res) => {
  const { page, limit, skip, take } = parsePagination(req.query);
  const [users, total] = await Promise.all([
    prisma.user.findMany({ skip, take, orderBy: { createdAt: 'desc' } }),
    prisma.user.count(),
  ]);
  return paginatedJson(res, users.map(toUserResponse), total, page, limit);
});

router.post('/', authenticate, authorize('ADMIN'), [
  body('firstName').trim().notEmpty(),
  body('lastName').trim().notEmpty(),
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('role').isIn(['ADMIN', 'INSPECTOR', 'USER']),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { firstName, lastName, email, password, role } = req.body;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return res.status(409).json({ success: false, message: 'Email already registered' });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await prisma.user.create({
    data: {
      firstName,
      lastName,
      email,
      passwordHash,
      role,
      emailVerified: true,
    },
  });

  res.status(201).json({
    success: true,
    message: `${role} account created successfully`,
    data: toUserResponse(user),
  });
});

router.patch('/:id/role', authenticate, authorize('ADMIN'), [
  body('role').isIn(['ADMIN', 'INSPECTOR', 'USER']),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: { role: req.body.role },
  });
  res.json({ success: true, data: toUserResponse(user) });
});

router.delete('/:id', authenticate, authorize('ADMIN'), async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
  }
  await prisma.user.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'User deleted' });
});

export default router;
