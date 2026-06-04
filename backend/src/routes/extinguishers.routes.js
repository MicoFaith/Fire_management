import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../../shared/lib/prisma.js';
import { authenticate, authorize } from '../../shared/middleware/auth.js';
import { toExtinguisherResponse } from '../../shared/utils/extinguisherDto.js';
import { parsePagination } from '../../shared/utils/pagination.js';

const router = Router();

const TYPES = ['WATER', 'CO2', 'FOAM', 'DRY_CHEMICAL'];
const SIZES = ['LB_2_5', 'LB_5', 'LB_9', 'LB_12', 'LB_1_5']; // LB_1_5 legacy alias for 2.5 lb
const STATUSES = ['ACTIVE', 'EXPIRED', 'MAINTENANCE', 'DECOMMISSIONED'];

const createRules = [
  body('serialNumber').trim().notEmpty(),
  body('location').trim().notEmpty(),
  body('type').isIn(TYPES),
  body('size').isIn(SIZES),
  body('installationDate').isISO8601(),
  body('expiryDate').isISO8601(),
  body('status').optional().isIn(STATUSES),
];

router.get('/', authenticate, async (req, res) => {
  const { page, limit, skip, take } = parsePagination(req.query);
  const { search, status } = req.query;
  const where = {};
  if (status && STATUSES.includes(status)) where.status = status;
  if (search?.trim()) {
    const q = search.trim();
    where.OR = [
      { serialNumber: { contains: q, mode: 'insensitive' } },
      { location: { contains: q, mode: 'insensitive' } },
    ];
  }
  const [items, total, statusGroups] = await Promise.all([
    prisma.fireExtinguisher.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
    prisma.fireExtinguisher.count({ where }),
    prisma.fireExtinguisher.groupBy({ by: ['status'], _count: { _all: true } }),
  ]);
  const statusCounts = Object.fromEntries(statusGroups.map((g) => [g.status, g._count._all]));
  return res.json({
    success: true,
    data: items.map(toExtinguisherResponse),
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
    meta: { statusCounts },
  });
});

router.get('/:id', authenticate, async (req, res) => {
  const item = await prisma.fireExtinguisher.findUnique({
    where: { id: req.params.id },
    include: {
      inspections: {
        orderBy: { inspectionDate: 'desc' },
        take: 10,
        include: {
          inspector: { select: { id: true, firstName: true, lastName: true } },
        },
      },
      maintenanceLogs: {
        orderBy: { maintenanceDate: 'desc' },
        take: 10,
        include: { inspector: { select: { id: true, firstName: true, lastName: true } } },
      },
    },
  });
  if (!item) return res.status(404).json({ success: false, message: 'Extinguisher not found' });
  res.json({ success: true, data: item });
});

router.post('/', authenticate, authorize('ADMIN', 'INSPECTOR'), createRules, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array().map((e) => e.msg).join('; '),
      errors: errors.array(),
    });
  }

  const dup = await prisma.fireExtinguisher.findUnique({
    where: { serialNumber: req.body.serialNumber },
  });
  if (dup) return res.status(409).json({ success: false, message: 'Serial number already exists' });

  const item = await prisma.fireExtinguisher.create({
    data: {
      serialNumber: req.body.serialNumber,
      location: req.body.location,
      type: req.body.type,
      size: req.body.size,
      installationDate: new Date(req.body.installationDate),
      expiryDate: new Date(req.body.expiryDate),
      status: req.body.status || 'ACTIVE',
    },
  });

  res.status(201).json({ success: true, data: toExtinguisherResponse(item) });
});

router.put('/:id', authenticate, authorize('ADMIN', 'INSPECTOR'), createRules, async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array().map((e) => e.msg).join('; '),
      errors: errors.array(),
    });
  }

  const item = await prisma.fireExtinguisher.update({
    where: { id: req.params.id },
    data: {
      serialNumber: req.body.serialNumber,
      location: req.body.location,
      type: req.body.type,
      size: req.body.size,
      installationDate: new Date(req.body.installationDate),
      expiryDate: new Date(req.body.expiryDate),
      status: req.body.status,
    },
  });

  res.json({ success: true, data: toExtinguisherResponse(item) });
});

router.delete('/:id', authenticate, authorize('ADMIN'), async (req, res) => {
  await prisma.fireExtinguisher.delete({ where: { id: req.params.id } });
  res.json({ success: true, message: 'Extinguisher deleted' });
});

export default router;
