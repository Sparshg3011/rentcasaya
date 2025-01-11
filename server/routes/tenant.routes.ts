// server/routes/tenant.routes.ts
import { Router, Request, Response } from 'express';
import {
  signupTenant,
  loginTenant,
  getTenantProfile,
  getAllProperties,
  searchPropertiesUsingAI,
  filterProperties,
  getPropertiesForMap,
  addToFavorites,
  applyToProperty,
  updateTenantProfile,
  updateTenantPaymentInfo,
  uploadTenantProfileImage,
  deleteTenantProfileImage,
  uploadApplicationDocuments,
  updateApplicationDocuments,
  revokeApplication,
  getTenantApplications,
  getTenantApplication,
  getTenantApplicationsByStatus,
  revokeManyApplications,
  addApplicationNote,
  getApplicationNotes,
  initiatePlaidVerification,
  completePlaidVerification,
  getVerificationStatus,
} from '../services/tenant.service';
import { createSandboxPublicToken } from '../services/plaid.service';
import { authenticateToken } from '../middleware/auth.middleware';
import multer from 'multer';
import { updateApplicationStatus } from '../models/property.model';

const router = Router();
const upload = multer();

/**
 * @swagger
 * tags:
 *   name: Tenants
 *   description: API endpoints for tenant management
 */

/**
 * @swagger
 * /api/tenant/signup:
 *   post:
 *     summary: Register a new tenant
 *     tags: [Tenants]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       201:
 *         description: Tenant created successfully
 *       400:
 *         description: Invalid input
 */
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const tenant = await signupTenant({ name, email, password });
    res.status(201).json({ tenantId: tenant.supabaseId, message: 'Signup successful' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/tenant/login:
 *   post:
 *     summary: Authenticate a tenant
 *     tags: [Tenants]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 format: password
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Authentication failed
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await loginTenant({ email, password });
    res.status(200).json(result);
  } catch (err: any) {
    res.status(401).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/tenant/profile:
 *   get:
 *     summary: Get tenant profile
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: x-supabase-id
 *         schema:
 *           type: string
 *         required: true
 *         description: Supabase ID of the tenant
 *     responses:
 *       200:
 *         description: Tenant profile retrieved successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const profile = await getTenantProfile(supabaseId);
    res.status(200).json(profile);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/tenant/profile:
 *   put:
 *     summary: Update tenant profile
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: x-supabase-id
 *         schema:
 *           type: string
 *         required: true
 *         description: Supabase ID of the tenant
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               phone:
 *                 type: string
 *               address:
 *                 type: string
 *               occupation:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const result = await updateTenantProfile(supabaseId, req.body);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/tenant/payment-info:
 *   put:
 *     summary: Update tenant payment information
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: x-supabase-id
 *         schema:
 *           type: string
 *         required: true
 *         description: Supabase ID of the tenant
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               bankName:
 *                 type: string
 *               accountNumber:
 *                 type: string
 *               routingNumber:
 *                 type: string
 *     responses:
 *       200:
 *         description: Payment information updated successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.put('/payment-info', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const result = await updateTenantPaymentInfo(supabaseId, req.body);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/profile-image', 
  authenticateToken, 
  upload.single('image'), 
  async (req, res) => {
    try {
      const supabaseId = req.header('x-supabase-id');
      if (!supabaseId) throw new Error('Missing Supabase ID');
      
      if (!req.file) throw new Error('No image file provided');

      const accessToken = req.header('Authorization')?.replace('Bearer ', '');
      if (!accessToken) throw new Error('No access token provided');

      const result = await uploadTenantProfileImage(supabaseId, req.file, accessToken);
      res.status(200).json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
});

router.delete('/profile-image', 
  authenticateToken, 
  async (req, res) => {
    try {
      const supabaseId = req.header('x-supabase-id');
      if (!supabaseId) throw new Error('Missing Supabase ID');

      const result = await deleteTenantProfileImage(supabaseId);
      res.status(200).json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
});

/**
 * @swagger
 * /api/tenant/properties:
 *   get:
 *     summary: Get all available properties
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of properties retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get('/properties', async (_req, res) => {
  try {
    const properties = await getAllProperties();
    res.status(200).json(properties);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/tenant/properties/search:
 *   post:
 *     summary: Search properties using AI
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - query
 *             properties:
 *               query:
 *                 type: string
 *                 description: Natural language search query
 *     responses:
 *       200:
 *         description: Search results retrieved successfully
 *       400:
 *         description: Invalid input
 */
router.post('/properties/search', async (req, res) => {
  try {
    const { preferences } = req.body;
    const results = await searchPropertiesUsingAI(preferences || {});
    res.status(200).json(results);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/tenant/properties/filter:
 *   post:
 *     summary: Filter properties
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               minPrice:
 *                 type: number
 *               maxPrice:
 *                 type: number
 *               location:
 *                 type: string
 *               amenities:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Filtered properties retrieved successfully
 *       400:
 *         description: Invalid input
 */
router.get('/properties/filter', async (req, res) => {
  try {
    const results = await filterProperties(req.query);
    res.status(200).json(results);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/tenant/properties/map:
 *   get:
 *     summary: Get properties for map view
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: bounds
 *         schema:
 *           type: object
 *           properties:
 *             north:
 *               type: number
 *             south:
 *               type: number
 *             east:
 *               type: number
 *             west:
 *               type: number
 *     responses:
 *       200:
 *         description: Map properties retrieved successfully
 *       400:
 *         description: Invalid input
 */
router.get('/properties/map', async (_req, res) => {
  try {
    const locations = await getPropertiesForMap();
    res.status(200).json(locations);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 4. FAVORITES
router.post('/favorites', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { propertyId } = req.body;
    if (!propertyId) throw new Error('Missing propertyId');

    const result = await addToFavorites(supabaseId, propertyId);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// 5. APPLICATIONS
/**
 * @swagger
 * /api/tenant/applications:
 *   get:
 *     summary: Get all tenant applications
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: x-supabase-id
 *         schema:
 *           type: string
 *         required: true
 *         description: Supabase ID of the tenant
 *     responses:
 *       200:
 *         description: Applications retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get('/applications', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const applications = await getTenantApplications(supabaseId);
    res.status(200).json(applications);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/tenant/applications/{status}:
 *   get:
 *     summary: Get tenant applications by status
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: status
 *         schema:
 *           type: string
 *           enum: [pending, approved, rejected]
 *         required: true
 *         description: Status of applications to retrieve
 *     responses:
 *       200:
 *         description: Applications retrieved successfully
 *       400:
 *         description: Invalid status
 */
router.get('/applications/status/:status', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { status } = req.params;
    if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
      throw new Error('Invalid status. Must be Pending, Approved, or Rejected');
    }

    const applications = await getTenantApplicationsByStatus(
      supabaseId, 
      status as 'Pending' | 'Approved' | 'Rejected'
    );
    res.status(200).json(applications);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/applications/bulk-revoke', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { applicationIds } = req.body;
    if (!applicationIds || !Array.isArray(applicationIds) || applicationIds.length === 0) {
      throw new Error('Must provide an array of application IDs');
    }

    const result = await revokeManyApplications(supabaseId, applicationIds);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Add application note
router.post('/applications/:applicationId/notes', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { applicationId } = req.params;
    const { content } = req.body;

    if (!content) throw new Error('Note content is required');

    const note = await addApplicationNote(supabaseId, applicationId, {
      content
    });

    res.status(201).json(note);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Get application notes
router.get('/applications/:applicationId/notes', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { applicationId } = req.params;
    const notes = await getApplicationNotes(supabaseId, applicationId);

    res.status(200).json(notes);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Plaid Verification Routes
/**
 * @swagger
 * /api/tenant/verify/plaid/init:
 *   post:
 *     summary: Initialize Plaid verification
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Plaid verification initialized successfully
 *       400:
 *         description: Initialization failed
 */
router.post('/verify/plaid/init', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const supabaseId = req.headers['x-supabase-id'] as string;
    if (!supabaseId) {
      res.status(400).json({ error: 'Missing Supabase ID' });
      return;
    }

    const result = await initiatePlaidVerification(supabaseId);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/tenant/verify/plaid/complete:
 *   post:
 *     summary: Complete Plaid verification
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - publicToken
 *             properties:
 *               publicToken:
 *                 type: string
 *     responses:
 *       200:
 *         description: Plaid verification completed successfully
 *       400:
 *         description: Verification failed
 */
router.post('/verify/plaid/complete', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const supabaseId = req.headers['x-supabase-id'] as string;
    if (!supabaseId) {
      res.status(400).json({ error: 'Missing Supabase ID' });
      return;
    }

    const { public_token } = req.body;
    if (!public_token) {
      res.status(400).json({ error: 'Public token is required' });
      return;
    }

    const result = await completePlaidVerification(supabaseId, public_token);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/verify/status', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const supabaseId = req.headers['x-supabase-id'] as string;
    if (!supabaseId) {
      res.status(400).json({ error: 'Missing Supabase ID' });
      return;
    }

    const status = await getVerificationStatus(supabaseId);
    res.status(200).json(status);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/verify/plaid/sandbox-token', authenticateToken, async (req: Request, res: Response): Promise<void> => {
  try {
    const supabaseId = req.headers['x-supabase-id'] as string;
    if (!supabaseId) {
      res.status(400).json({ error: 'Missing Supabase ID' });
      return;
    }

    const publicToken = await createSandboxPublicToken();
    res.status(200).json({ publicToken });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;