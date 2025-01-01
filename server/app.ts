import 'dotenv/config';
import express, { Express } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import tenantRoutes from './routes/tenant.routes';
import landlordRoutes from './routes/landlord.routes';
import propertyRoutes from './routes/property.routes';
import scoringRoutes from './routes/scoring.routes';
import profileRoutes from './routes/profile.routes';

dotenv.config();

const app: Express = express();
const port = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/tenant', tenantRoutes);
app.use('/api/landlord', landlordRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/scoring', scoringRoutes);
app.use('/api/profile', profileRoutes);

// Start server
app.listen(port, () => {
  console.log(`⚡️[server]: Server is running at http://localhost:${port}`);
});

export default app;
