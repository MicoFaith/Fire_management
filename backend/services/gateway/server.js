import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { securityHeaders, apiRateLimit } from '../../shared/middleware/security.js';
import path from 'path';
import { fileURLToPath } from 'url';
import { createProxyMiddleware } from 'http-proxy-middleware';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import { mountEmailVerificationPage, mountFrontendRedirects, proxyPathRewrite } from '../../shared/frontendRedirects.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = process.env.PORT || 8080;

const SERVICE_MAP = {
  '/api/v1/auth': process.env.AUTH_SERVICE_URL || 'http://localhost:8081',
  '/api/v1/users': process.env.USER_SERVICE_URL || 'http://localhost:8082',
  '/api/v1/extinguishers': process.env.EXTINGUISHER_SERVICE_URL || 'http://localhost:8083',
  '/api/v1/inspections': process.env.INSPECTION_SERVICE_URL || 'http://localhost:8084',
  '/api/v1/maintenance': process.env.INSPECTION_SERVICE_URL || 'http://localhost:8084',
  '/api/v1/reports': process.env.REPORTING_SERVICE_URL || 'http://localhost:8085',
  '/api/v1/notifications': process.env.NOTIFICATION_SERVICE_URL || 'http://localhost:8086',
};

const app = express();
app.use(securityHeaders);
app.use(apiRateLimit);
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:5173', credentials: true }));

mountEmailVerificationPage(app);
mountFrontendRedirects(app);

app.get('/api/health', (_req, res) => {
  res.json({
    success: true,
    service: 'TZW FEMS API Gateway',
    version: '1.0.0',
    mode: 'microservices',
    routes: Object.keys(SERVICE_MAP),
  });
});

const swaggerPath = path.join(__dirname, '../../swagger/openapi.yaml');
try {
  const swaggerDocument = YAML.load(swaggerPath);
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument, {
    customSiteTitle: 'TZW FEMS API Documentation',
  }));
} catch {
  console.warn('Swagger file not loaded');
}

for (const [route, target] of Object.entries(SERVICE_MAP)) {
  // Express strips the mount path; microservices expect the full path (e.g. /api/v1/auth/login).
  app.use(
    route,
    createProxyMiddleware({
      target,
      changeOrigin: true,
      pathRewrite: proxyPathRewrite(route),
    }),
  );
}

app.listen(PORT, () => {
  console.log(`API Gateway → http://localhost:${PORT}`);
  console.log('Swagger UI → http://localhost:' + PORT + '/api/docs');
  Object.entries(SERVICE_MAP).forEach(([route, target]) => {
    console.log(`  ${route} → ${target}`);
  });
});
