// server/routes/tenant.routes.ts
import { Router, Request, Response } from 'express';
import { prisma } from '../models/prisma';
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
  getFavorites,
  removeFromFavorites,
  checkApplicationExists,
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

/**
 * @swagger
 * /api/tenant/profile-image:
 *   post:
 *     summary: Upload tenant profile image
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Profile image uploaded successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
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

/**
 * @swagger
 * /api/tenant/profile-image:
 *   delete:
 *     summary: Delete tenant profile image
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
 *         description: Profile image deleted successfully
 *       400:
 *         description: Bad request
 */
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
 * /api/tenant/favorites:
 *   post:
 *     summary: Add a property to favorites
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
 *             required:
 *               - propertyId
 *             properties:
 *               propertyId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Property added to favorites successfully
 *       400:
 *         description: Bad request
 */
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

/**
 * @swagger
 * /api/tenant/favorites:
 *   get:
 *     summary: Get tenant's favorite properties
 *     tags: [Tenant]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: header
 *         name: x-supabase-id
 *         required: true
 *         description: Supabase ID of the tenant
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of favorite properties
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 favorites:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       property:
 *                         type: object
 *                         properties:
 *                           id:
 *                             type: string
 *                           address:
 *                             type: string
 *                           price:
 *                             type: number
 *                           photos:
 *                             type: array
 *                             items:
 *                               type: string
 *                           bedrooms:
 *                             type: number
 *                           bathrooms:
 *                             type: number
 *                           landlord:
 *                             type: object
 *                             properties:
 *                               firstName:
 *                                 type: string
 *                               lastName:
 *                                 type: string
 *                               email:
 *                                 type: string
 *                               phone:
 *                                 type: string
 */
router.get('/favorites', authenticateToken, async (req: Request, res: Response) => {
  try {
    const supabaseId = req.headers['x-supabase-id'] as string;
    if (!supabaseId) {
      return res.status(400).json({ error: 'x-supabase-id header is required' });
    }

    const result = await getFavorites(supabaseId);
    return res.json(result);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/tenant/applications/bulk-revoke:
 *   post:
 *     summary: Revoke multiple applications at once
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
 *             required:
 *               - applicationIds
 *             properties:
 *               applicationIds:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Applications revoked successfully
 *       400:
 *         description: Bad request
 */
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

/**
 * @swagger
 * /api/tenant/verify/status:
 *   get:
 *     summary: Get tenant verification status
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
 *         description: Verification status retrieved successfully
 *       400:
 *         description: Bad request
 */

/**
 * @swagger
 * /api/tenant/verify/plaid/sandbox-token:
 *   post:
 *     summary: Get a Plaid sandbox public token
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
 *         description: Sandbox token generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 publicToken:
 *                   type: string
 *       400:
 *         description: Bad request
 */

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
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   title:
 *                     type: string
 *                   description:
 *                     type: string
 *                   price:
 *                     type: number
 *                   location:
 *                     type: string
 *                   images:
 *                     type: array
 *                     items:
 *                       type: string
 *                   landlordId:
 *                     type: string
 *                   status:
 *                     type: string
 *                     enum: [available, rented, pending]
 *       400:
 *         description: Bad request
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
 *             properties:
 *               preferences:
 *                 type: object
 *                 properties:
 *                   location:
 *                     type: string
 *                   priceRange:
 *                     type: object
 *                     properties:
 *                       min:
 *                         type: number
 *                       max:
 *                         type: number
 *     responses:
 *       200:
 *         description: AI-filtered list of properties
 *       400:
 *         description: Bad request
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
 *   get:
 *     summary: Filter properties based on criteria
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *         description: Minimum price
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *         description: Maximum price
 *       - in: query
 *         name: location
 *         schema:
 *           type: string
 *         description: Location to filter by
 *     responses:
 *       200:
 *         description: Filtered list of properties
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   title:
 *                     type: string
 *                   price:
 *                     type: number
 *                   location:
 *                     type: string
 *                   amenities:
 *                     type: array
 *                     items:
 *                       type: string
 *       400:
 *         description: Bad request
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

/**
 * @swagger
 * /api/tenant/applications/{applicationId}/notes:
 *   post:
 *     summary: Add a note to an application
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
 *       - in: path
 *         name: applicationId
 *         schema:
 *           type: string
 *         required: true
 *         description: ID of the application
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - content
 *             properties:
 *               content:
 *                 type: string
 *     responses:
 *       201:
 *         description: Note added successfully
 *       400:
 *         description: Bad request
 */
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

/**
 * @swagger
 * /api/tenant/applications/{applicationId}/notes:
 *   get:
 *     summary: Get notes for an application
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
 *       - in: path
 *         name: applicationId
 *         schema:
 *           type: string
 *         required: true
 *         description: ID of the application
 *     responses:
 *       200:
 *         description: Application notes retrieved successfully
 *       400:
 *         description: Bad request
 */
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
 *     parameters:
 *       - in: header
 *         name: x-supabase-id
 *         schema:
 *           type: string
 *         required: true
 *         description: Supabase ID of the tenant
 *     responses:
 *       200:
 *         description: Plaid verification initialized successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 linkToken:
 *                   type: string
 *                   description: Token to initialize Plaid Link
 *       400:
 *         description: Bad request
 *       500:
 *         description: Server error during initialization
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
 *             required:
 *               - public_token
 *             properties:
 *               public_token:
 *                 type: string
 *                 description: Public token received from Plaid Link
 *     responses:
 *       200:
 *         description: Plaid verification completed successfully
 *       400:
 *         description: Bad request or missing token
 *       500:
 *         description: Server error during verification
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

/**
 * @swagger
 * /api/tenant/verify/status:
 *   get:
 *     summary: Get tenant's Plaid verification status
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
 *         description: Verification status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   enum: [pending, verified, failed]
 *                 lastVerified:
 *                   type: string
 *                   format: date-time
 *       400:
 *         description: Bad request
 *       500:
 *         description: Server error
 */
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

// /**
//  * @swagger
//  * /api/tenant/verify/plaid/sandbox-token:
//  *   post:
//  *     summary: Generate a Plaid sandbox public token for testing
//  *     tags: [Tenants]
//  *     security:
//  *       - bearerAuth: []
//  *     parameters:
//  *       - in: header
//  *         name: x-supabase-id
//  *         schema:
//  *           type: string
//  *         required: true
//  *         description: Supabase ID of the tenant
//  *     responses:
//  *       200:
//  *         description: Sandbox token generated successfully
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 publicToken:
//  *                   type: string
//  *                   description: Sandbox public token for testing
//  *       400:
//  *         description: Bad request
//  *       500:
//  *         description: Server error generating sandbox token
//  */
// router.post('/verify/plaid/sandbox-token', authenticateToken, async (req: Request, res: Response): Promise<void> => {
//   try {
//     const supabaseId = req.headers['x-supabase-id'] as string;
//     if (!supabaseId) {
//       res.status(400).json({ error: 'Missing Supabase ID' });
//       return;
//     }

//     const publicToken = await createSandboxPublicToken();
//     res.status(200).json({ publicToken });
//   } catch (err: any) {
//     res.status(500).json({ error: err.message });
//   }
// });

/**
 * @swagger
 * /api/tenant/applications:
 *   post:
 *     summary: Submit a new rental application
 *     tags: [Applications]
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
 *             required:
 *               - propertyId
 *               - moveInDate
 *               - leaseDuration
 *             properties:
 *               propertyId:
 *                 type: string
 *               moveInDate:
 *                 type: string
 *                 format: date
 *               leaseDuration:
 *                 type: number
 *               additionalNotes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Application submitted successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.post('/applications', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { propertyId, documents } = req.body;
    if (!propertyId) throw new Error('Missing propertyId');

    if (!documents) {
      throw new Error('Documents are required for application submission');
    }

    const requiredDocs = ['id', 'bankStatement', 'form410'];
    const missingDocs = requiredDocs.filter(doc => !documents[doc]);
    if (missingDocs.length > 0) {
      throw new Error(`Missing required documents: ${missingDocs.join(', ')}`);
    }

    const result = await applyToProperty(supabaseId, propertyId, documents);
    res.status(201).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/tenant/favorites/{propertyId}:
 *   delete:
 *     summary: Remove a property from favorites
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
 *       - in: path
 *         name: propertyId
 *         schema:
 *           type: string
 *         required: true
 *         description: ID of the property to remove from favorites
 *     responses:
 *       200:
 *         description: Property removed from favorites successfully
 *       400:
 *         description: Bad request
 */
router.delete('/favorites/:propertyId', authenticateToken, async (req: Request, res: Response) => {
  try {
    const supabaseId = req.headers['x-supabase-id'] as string;
    if (!supabaseId) {
      return res.status(400).json({ error: 'x-supabase-id header is required' });
    }

    const { propertyId } = req.params;
    if (!propertyId) {
      return res.status(400).json({ error: 'propertyId is required' });
    }

    const result = await removeFromFavorites(supabaseId, propertyId);
    return res.json(result);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/tenant/applications/documents:
 *   post:
 *     summary: Upload application documents
 *     tags: [Applications]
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
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - idFile
 *               - bankStatementFile
 *               - form410File
 *             properties:
 *               idFile:
 *                 type: string
 *                 format: binary
 *               bankStatementFile:
 *                 type: string
 *                 format: binary
 *               form410File:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Documents uploaded successfully
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.post('/applications/documents', 
  authenticateToken,
  upload.fields([
    { name: 'idFile', maxCount: 1 },
    { name: 'bankStatementFile', maxCount: 1 },
    { name: 'form410File', maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const supabaseId = req.header('x-supabase-id');
      if (!supabaseId) throw new Error('Missing Supabase ID');

      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      if (!files.idFile?.[0] || !files.bankStatementFile?.[0] || !files.form410File?.[0]) {
        throw new Error('All required files must be provided');
      }

      const accessToken = req.header('Authorization')?.replace('Bearer ', '');
      if (!accessToken) throw new Error('No access token provided');

      const result = await uploadApplicationDocuments(
        supabaseId,
        files.idFile[0],
        files.bankStatementFile[0],
        files.form410File[0],
        accessToken
      );

      res.status(200).json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
);

/**
 * @swagger
 * /api/tenant/applications/check/{propertyId}:
 *   get:
 *     summary: Check if tenant has already applied to a property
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
 *       - in: path
 *         name: propertyId
 *         schema:
 *           type: string
 *         required: true
 *         description: ID of the property to check
 *     responses:
 *       200:
 *         description: Application check successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 hasApplied:
 *                   type: boolean
 *                 application:
 *                   type: object
 *                   nullable: true
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 */
router.get('/applications/check/:propertyId', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { propertyId } = req.params;
    if (!propertyId) throw new Error('Missing property ID');

    const result = await checkApplicationExists(supabaseId, propertyId);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router;