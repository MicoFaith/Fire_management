import express from 'express';
import cors from 'cors';
import { securityHeaders, apiRateLimit } from '../shared/middleware/security.js';
import path from 'path';
import { fileURLToPath } from 'url';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';

import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/users.routes.js';
import extinguisherRoutes from './routes/extinguishers.routes.js';
import inspectionRoutes from './routes/inspections.routes.js';
import maintenanceRoutes from './routes/maintenance.routes.js';
import reportRoutes from './routes/reports.routes.js';
import notificationRoutes from './routes/notifications.routes.js';
import { mountEmailVerificationPage, mountFrontendRedirects } from '../shared/frontendRedirects.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const swaggerDocument = YAML.load(path.join(__dirname, '../swagger/openapi.yaml'));

const app = express();

app.use(securityHeaders);
app.use(apiRateLimit);
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '1mb' }));

mountEmailVerificationPage(app);
mountFrontendRedirects(app);

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'TZW FEMS API Gateway',
    version: '1.0.0',
    microservices: [
      'auth-service',
      'user-service',
      'extinguisher-service',
      'inspection-service',
      'reporting-service',
      'notification-service',
    ],
  });
});

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
  customSiteTitle: 'TZW FEMS API Documentation',
}));

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/extinguishers', extinguisherRoutes);
app.use('/api/v1/inspections', inspectionRoutes);
app.use('/api/v1/maintenance', maintenanceRoutes);
app.use('/api/v1/reports', reportRoutes);
app.use('/api/v1/notifications', notificationRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

export default app;
