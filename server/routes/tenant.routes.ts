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
 *     tags: [Properties]
 *     responses:
 *       200:
 *         description: List of all properties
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
 *       400:
 *         description: Bad request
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
 *     tags: [Properties]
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
 *                   amenities:
 *                     type: array
 *                     items:
 *                       type: string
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
 *     tags: [Properties]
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
 *       - in: query
 *         name: bedrooms
 *         schema:
 *           type: number
 *         description: Number of bedrooms
 *     responses:
 *       200:
 *         description: Filtered list of properties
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
 *     tags: [Properties]
 *     responses:
 *       200:
 *         description: List of property locations
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   latitude:
 *                     type: number
 *                   longitude:
 *                     type: number
 *                   title:
 *                     type: string
 *       400:
 *         description: Bad request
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
 *   post:
 *     summary: Submit a property application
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
 *               - documents
 *             properties:
 *               propertyId:
 *                 type: string
 *               documents:
 *                 type: object
 *                 required:
 *                   - id
 *                   - bankStatement
 *                   - form410
 *                 properties:
 *                   id:
 *                     type: string
 *                   bankStatement:
 *                     type: string
 *                   form410:
 *                     type: string
 *     responses:
 *       200:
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
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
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
 *               - id
 *               - bankStatement
 *               - form410
 *             properties:
 *               id:
 *                 type: string
 *                 format: binary
 *               bankStatement:
 *                 type: string
 *                 format: binary
 *               form410:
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
    { name: 'id', maxCount: 1 },
    { name: 'bankStatement', maxCount: 1 },
    { name: 'form410', maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const supabaseId = req.header('x-supabase-id');
      if (!supabaseId) throw new Error('Missing Supabase ID');

      const accessToken = req.header('Authorization')?.replace('Bearer ', '');
      if (!accessToken) throw new Error('No access token provided');

      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      if (!files.id || !files.bankStatement || !files.form410) {
        throw new Error('Missing required documents');
      }

      const result = await uploadApplicationDocuments(
        supabaseId,
        files.id[0],
        files.bankStatement[0],
        files.form410[0],
        accessToken
      );
      
      res.status(200).json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
});

router.put('/applications/:applicationId/status', authenticateToken, async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status } = req.body;

    if (!applicationId) throw new Error('Missing application ID');
    if (!status || !['Approved', 'Rejected'].includes(status)) {
      throw new Error('Invalid status. Must be either Approved or Rejected');
    }

    const result = await updateApplicationStatus(applicationId, status);
    res.status(200).json({
      message: `Application ${status.toLowerCase()} successfully`,
      application: result
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/applications/:applicationId/documents', 
  authenticateToken,
  upload.fields([
    { name: 'id', maxCount: 1 },
    { name: 'bankStatement', maxCount: 1 },
    { name: 'form410', maxCount: 1 }
  ]),
  async (req, res) => {
    try {
      const supabaseId = req.header('x-supabase-id');
      if (!supabaseId) throw new Error('Missing Supabase ID');

      const { applicationId } = req.params;
      if (!applicationId) throw new Error('Missing application ID');

      const accessToken = req.header('Authorization')?.replace('Bearer ', '');
      if (!accessToken) throw new Error('No access token provided');

      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      // Allow partial updates (not all documents need to be provided)
      const result = await updateApplicationDocuments(
        supabaseId,
        applicationId,
        accessToken,
        files.id?.[0],
        files.bankStatement?.[0],
        files.form410?.[0]
      );
      
      res.status(200).json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
});

router.delete('/applications/:applicationId', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { applicationId } = req.params;
    if (!applicationId) throw new Error('Missing application ID');

    const result = await revokeApplication(supabaseId, applicationId);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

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

router.get('/applications/:applicationId', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { applicationId } = req.params;
    if (!applicationId) throw new Error('Missing application ID');

    const application = await getTenantApplication(supabaseId, applicationId);
    res.status(200).json(application);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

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