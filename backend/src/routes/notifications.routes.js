import { Router } from 'express';
import prisma from '../../shared/lib/prisma.js';
import { authenticate } from '../../shared/middleware/auth.js';
import { parsePagination } from '../../shared/utils/pagination.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const { page, limit, skip, take } = parsePagination(req.query, { defaultLimit: 15 });
  const where = { userId: req.user.id };
  const [notifications, total, unreadCount] = await Promise.all([
    prisma.notification.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
    prisma.notification.count({ where }),
    prisma.notification.count({ where: { ...where, read: false } }),
  ]);
  return res.json({
    success: true,
    data: notifications,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    meta: { unreadCount },
  });
});

router.post('/read-all', authenticate, async (req, res) => {
  await prisma.notification.updateMany({
    where: { userId: req.user.id, read: false },
    data: { read: true },
  });
  res.json({ success: true, message: 'All notifications marked as read' });
});

router.patch('/:id/read', authenticate, async (req, res) => {
  const notification = await prisma.notification.updateMany({
    where: { id: req.params.id, userId: req.user.id },
    data: { read: true },
  });
  if (!notification.count) {
    return res.status(404).json({ success: false, message: 'Notification not found' });
  }
  res.json({ success: true, message: 'Marked as read' });
});

router.patch('/read-all', authenticate, async (req, res) => {
  await prisma.notification.updateMany({
    where: { userId: req.user.id, read: false },
    data: { read: true },
  });
  res.json({ success: true, message: 'All notifications marked as read' });
});

export default router;
