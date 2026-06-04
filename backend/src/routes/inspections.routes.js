import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../../shared/lib/prisma.js';
import { authenticate, authorize } from '../../shared/middleware/auth.js';
import { parsePagination, paginatedJson } from '../../shared/utils/pagination.js';

const router = Router();

async function notifyUser(userId, type, message) {
  await prisma.notification.create({ data: { userId, type, message } }).catch(() => {});
}

router.get('/', authenticate, async (req, res) => {
  const { status } = req.query;
  const validStatuses = ['SCHEDULED', 'COMPLETED', 'OVERDUE', 'CANCELLED'];
  const { page, limit, skip, take } = parsePagination(req.query);

  const where = req.user.role === 'USER' ? { scheduledById: req.user.id } : {};
  if (status && validStatuses.includes(status)) where.status = status;

  const [inspections, total, statusGroups] = await Promise.all([
    prisma.inspection.findMany({
      where,
      skip,
      take,
      include: {
        extinguisher: { select: { id: true, serialNumber: true, location: true, type: true } },
        scheduledBy: { select: { id: true, firstName: true, lastName: true, email: true } },
        inspector: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
      orderBy: { inspectionDate: 'asc' },
    }),
    prisma.inspection.count({ where }),
    prisma.inspection.groupBy({ by: ['status'], where, _count: { _all: true } }),
  ]);

  const statusCounts = Object.fromEntries(statusGroups.map((g) => [g.status, g._count._all]));
  return res.json({
    success: true,
    data: inspections,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    meta: { statusCounts },
  });
});

router.get('/:id', authenticate, async (req, res) => {
  const inspection = await prisma.inspection.findUnique({
    where: { id: req.params.id },
    include: {
      extinguisher: true,
      scheduledBy: { select: { id: true, firstName: true, lastName: true } },
      inspector: { select: { id: true, firstName: true, lastName: true } },
    },
  });
  if (!inspection) return res.status(404).json({ success: false, message: 'Inspection not found' });
  res.json({ success: true, data: inspection });
});

router.post(
  '/schedule',
  authenticate,
  [
    body('extinguisherId').notEmpty().withMessage('Extinguisher is required'),
    body('inspectionDate').isISO8601().withMessage('Valid inspection date required'),
    body('inspectionTime').matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage('Time must be HH:MM format'),
    body('inspectorId').optional().isUUID(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const ext = await prisma.fireExtinguisher.findUnique({
      where: { id: req.body.extinguisherId },
    });
    if (!ext) return res.status(404).json({ success: false, message: 'Extinguisher not found' });

    const inspection = await prisma.inspection.create({
      data: {
        extinguisherId: req.body.extinguisherId,
        scheduledById: req.user.id,
        inspectorId: req.body.inspectorId || null,
        inspectionDate: new Date(req.body.inspectionDate),
        inspectionTime: req.body.inspectionTime,
        status: 'SCHEDULED',
      },
      include: {
        extinguisher: { select: { id: true, serialNumber: true, location: true } },
        scheduledBy: { select: { id: true, firstName: true, lastName: true } },
        inspector: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    if (req.body.inspectorId) {
      await notifyUser(
        req.body.inspectorId,
        'INSPECTION_ASSIGNED',
        `You have been assigned an inspection for ${ext.serialNumber} on ${req.body.inspectionDate} at ${req.body.inspectionTime}`,
      );
    }

    const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
    for (const admin of admins) {
      await notifyUser(
        admin.id,
        'INSPECTION_SCHEDULED',
        `Inspection scheduled for ${ext.serialNumber} on ${req.body.inspectionDate} at ${req.body.inspectionTime}`,
      );
    }

    res.status(201).json({ success: true, data: inspection });
  },
);

router.patch(
  '/:id/complete',
  authenticate,
  authorize('ADMIN', 'INSPECTOR'),
  [body('resultNotes').optional().trim()],
  async (req, res) => {
    const existing = await prisma.inspection.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ success: false, message: 'Inspection not found' });
    if (existing.status === 'CANCELLED') {
      return res.status(400).json({ success: false, message: 'Cannot complete a cancelled inspection' });
    }

    const inspection = await prisma.inspection.update({
      where: { id: req.params.id },
      data: {
        status: 'COMPLETED',
        completedAt: new Date(),
        resultNotes: req.body.resultNotes || null,
        inspectorId: req.user.role !== 'ADMIN' ? req.user.id : existing.inspectorId,
      },
      include: {
        extinguisher: { select: { id: true, serialNumber: true, location: true } },
      },
    });

    res.json({ success: true, data: inspection });
  },
);

router.patch(
  '/:id/status',
  authenticate,
  authorize('ADMIN', 'INSPECTOR'),
  [body('status').isIn(['SCHEDULED', 'COMPLETED', 'OVERDUE', 'CANCELLED'])],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const inspection = await prisma.inspection.update({
      where: { id: req.params.id },
      data: {
        status: req.body.status,
        ...(req.body.status === 'COMPLETED' && { completedAt: new Date() }),
      },
      include: { extinguisher: true },
    });
    res.json({ success: true, data: inspection });
  },
);

router.delete('/:id', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    await prisma.inspection.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Inspection deleted' });
  } catch {
    res.status(404).json({ success: false, message: 'Inspection not found' });
  }
});

export default router;
