import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.middleware';
import {
  sendNotificationToTenant,
  sendNotificationToLandlord,
  sendNotificationToAllTenants,
  sendNotificationToAllLandlords
} from '../services/notification.service';

const router = Router();

// Send notification to a single tenant
router.post('/tenant/:id', authenticateToken, async (req, res) => {
  try {
    const tenantId = req.params.id;
    const { notificationId, mergeTags } = req.body;
    
    if (!notificationId) {
      return res.status(400).json({ error: 'notificationId is required' });
    }
    
    const result = await sendNotificationToTenant(tenantId, notificationId, mergeTags || {});
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

// Send notification to a single landlord
router.post('/landlord/:id', authenticateToken, async (req, res) => {
  try {
    const landlordId = req.params.id;
    const { notificationId, mergeTags } = req.body;
    
    if (!notificationId) {
      return res.status(400).json({ error: 'notificationId is required' });
    }
    
    const result = await sendNotificationToLandlord(landlordId, notificationId, mergeTags || {});
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

// Send notification to all tenants
router.post('/tenants', authenticateToken, async (req, res) => {
  try {
    const { notificationId, mergeTags } = req.body;
    
    if (!notificationId) {
      return res.status(400).json({ error: 'notificationId is required' });
    }
    
    const result = await sendNotificationToAllTenants(notificationId, mergeTags || {});
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

// Send notification to all landlords
router.post('/landlords', authenticateToken, async (req, res) => {
  try {
    const { notificationId, mergeTags } = req.body;
    
    if (!notificationId) {
      return res.status(400).json({ error: 'notificationId is required' });
    }
    
    const result = await sendNotificationToAllLandlords(notificationId, mergeTags || {});
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

export default router; 