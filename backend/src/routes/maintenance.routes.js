import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../../shared/lib/prisma.js';
import { authenticate, authorize } from '../../shared/middleware/auth.js';
import { parsePagination, paginatedJson } from '../../shared/utils/pagination.js';

const router = Router();

router.get('/', authenticate, async (req, res) => {
  const { extinguisherId } = req.query;
  const where = extinguisherId ? { extinguisherId } : {};
  const { page, limit, skip, take } = parsePagination(req.query);

  const [records, total] = await Promise.all([
    prisma.maintenanceLog.findMany({
      where,
      skip,
      take,
      include: {
        extinguisher: { select: { id: true, serialNumber: true, location: true, type: true } },
        inspector: { select: { id: true, firstName: true, lastName: true } },
      },
      orderBy: { maintenanceDate: 'desc' },
    }),
    prisma.maintenanceLog.count({ where }),
  ]);
  return paginatedJson(res, records, total, page, limit);
});

router.get('/:id', authenticate, async (req, res) => {
  const record = await prisma.maintenanceLog.findUnique({
    where: { id: req.params.id },
    include: {
      extinguisher: true,
      inspector: { select: { id: true, firstName: true, lastName: true } },
    },
  });
  if (!record) return res.status(404).json({ success: false, message: 'Maintenance log not found' });
  res.json({ success: true, data: record });
});

router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'INSPECTOR'),
  [
    body('extinguisherId').notEmpty().withMessage('Extinguisher is required'),
    body('actionTaken').trim().notEmpty().withMessage('Action taken is required'),
    body('maintenanceDate').isISO8601().withMessage('Valid date is required'),
    body('issuesIdentified').optional().trim(),
    body('notesAndRecommendations').optional().trim(),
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

    const record = await prisma.maintenanceLog.create({
      data: {
        extinguisherId: req.body.extinguisherId,
        inspectorId: req.user.id,
        actionTaken: req.body.actionTaken,
        maintenanceDate: new Date(req.body.maintenanceDate),
        issuesIdentified: req.body.issuesIdentified || null,
        notesAndRecommendations: req.body.notesAndRecommendations || null,
      },
      include: {
        extinguisher: { select: { id: true, serialNumber: true, location: true } },
        inspector: { select: { id: true, firstName: true, lastName: true } },
      },
    });

    const admins = await prisma.user.findMany({ where: { role: 'ADMIN' } });
    for (const admin of admins) {
      await prisma.notification.create({
        data: {
          userId: admin.id,
          type: 'MAINTENANCE_LOGGED',
          message: `Maintenance logged for ${ext.serialNumber}: ${req.body.actionTaken}`,
        },
      }).catch(() => {});
    }

    res.status(201).json({ success: true, data: record });
  },
);

router.put(
  '/:id',
  authenticate,
  authorize('ADMIN', 'INSPECTOR'),
  [
    body('actionTaken').optional().trim().notEmpty(),
    body('maintenanceDate').optional().isISO8601(),
    body('issuesIdentified').optional().trim(),
    body('notesAndRecommendations').optional().trim(),
  ],
  async (req, res) => {
    const existing = await prisma.maintenanceLog.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ success: false, message: 'Maintenance log not found' });

    if (req.user.role !== 'ADMIN' && existing.inspectorId !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this log' });
    }

    const { actionTaken, maintenanceDate, issuesIdentified, notesAndRecommendations } = req.body;
    const record = await prisma.maintenanceLog.update({
      where: { id: req.params.id },
      data: {
        ...(actionTaken && { actionTaken }),
        ...(maintenanceDate && { maintenanceDate: new Date(maintenanceDate) }),
        ...(issuesIdentified !== undefined && { issuesIdentified }),
        ...(notesAndRecommendations !== undefined && { notesAndRecommendations }),
      },
      include: {
        extinguisher: { select: { id: true, serialNumber: true, location: true } },
        inspector: { select: { id: true, firstName: true, lastName: true } },
      },
    });
    res.json({ success: true, data: record });
  },
);

router.delete('/:id', authenticate, authorize('ADMIN'), async (req, res) => {
  try {
    await prisma.maintenanceLog.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Maintenance log deleted' });
  } catch {
    res.status(404).json({ success: false, message: 'Maintenance log not found' });
  }
});

export default router;
