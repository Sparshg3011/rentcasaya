// server/routes/tenant.routes.ts
import express, { Request, Response } from 'express';
import { authenticateToken } from '../middleware/auth';
import * as tenantModel from '../models/tenant.model';

// Extend Request type to include user
interface AuthRequest extends Request {
  user: {
    id: string;
  };
}

const router = express.Router();

// Get tenant profile
router.get('/profile', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const tenant = await tenantModel.findTenantBySupabaseId((req as AuthRequest).user.id);
    if (!tenant) {
      res.status(404).json({ message: 'Tenant not found' });
      return;
    }
    res.json(tenant);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching tenant profile', error });
  }
});

// Update tenant profile
router.put('/profile', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const tenant = await tenantModel.updateTenantProfile((req as AuthRequest).user.id, req.body);
    res.json(tenant);
  } catch (error) {
    res.status(500).json({ message: 'Error updating tenant profile', error });
  }
});

export default router;