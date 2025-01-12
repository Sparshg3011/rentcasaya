// server/routes/tenant.routes.ts
import express from 'express';
import { authenticateUser } from '../middleware/auth';
import * as tenantModel from '../models/tenant.model';

const router = express.Router();

// Get tenant profile
router.get('/profile', authenticateUser, async (req, res) => {
  try {
    const tenant = await tenantModel.findTenantBySupabaseId(req.user.id);
    if (!tenant) {
      return res.status(404).json({ message: 'Tenant not found' });
    }
    res.json(tenant);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching tenant profile', error });
  }
});

// Update tenant profile
router.put('/profile', authenticateUser, async (req, res) => {
  try {
    const tenant = await tenantModel.updateTenantProfile(req.user.id, req.body);
    res.json(tenant);
  } catch (error) {
    res.status(500).json({ message: 'Error updating tenant profile', error });
  }
});

// Update tenant profile image
router.put('/profile/image', authenticateUser, async (req, res) => {
  try {
    const { imageUrl } = req.body;
    const tenant = await tenantModel.updateTenantProfileImage(req.user.id, imageUrl);
    res.json(tenant);
  } catch (error) {
    res.status(500).json({ message: 'Error updating profile image', error });
  }
});

// Update tenant verification
router.put('/verification', authenticateUser, async (req, res) => {
  try {
    const tenant = await tenantModel.updateTenantVerification(req.user.id, req.body);
    res.json(tenant);
  } catch (error) {
    res.status(500).json({ message: 'Error updating tenant verification', error });
  }
});

// Update tenant bank information
router.put('/bank-info', authenticateUser, async (req, res) => {
  try {
    const tenant = await tenantModel.updateTenantBankInfo(req.user.id, req.body);
    res.json(tenant);
  } catch (error) {
    res.status(500).json({ message: 'Error updating bank information', error });
  }
});

// Update tenant income verification
router.put('/income', authenticateUser, async (req, res) => {
  try {
    const tenant = await tenantModel.updateTenantIncome(req.user.id, req.body);
    res.json(tenant);
  } catch (error) {
    res.status(500).json({ message: 'Error updating income information', error });
  }
});

// Get tenant applications
router.get('/applications', authenticateUser, async (req, res) => {
  try {
    const applications = await tenantModel.findApplicationsByTenantId(req.user.id);
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applications', error });
  }
});

export default router;