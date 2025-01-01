import { Router } from 'express';
import {
  signupLandlord,
  loginLandlord,
  getLandlordProfile,
  addProperty,
  updateProperty,
  deleteProperty,
  getLandlordProperties,
  getLandlordProperty,
  updateLandlordProfile,
  updateLandlordBankInfo,
  uploadLandlordProfileImage,
  deleteLandlordProfileImage,
  getPropertyApplications,
  updateApplicationStatus,
  addApplicationNote,
  getApplicationNotes,
  addTenantReview,
  getTenantReviews,
  getApplicationDocuments,
} from '../services/landlord.service';
import { authenticateToken } from '../middleware/auth.middleware';
import multer from 'multer';

const router = Router();
const upload = multer();

// Landlord signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const landlord = await signupLandlord({ name, email, password });
    res.status(201).json({ 
      landlordId: landlord.supabaseId, 
      message: 'Signup successful. Please check your email to verify your account.' 
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});
// Add loginLandlord to imports
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await loginLandlord({ email, password });
    res.status(200).json(result);
  } catch (err: any) {
    res.status(401).json({ error: err.message });
  }
});


// Get landlord profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const profile = await getLandlordProfile(supabaseId);
    res.status(200).json(profile);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Add property
router.post('/property', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const propertyData = req.body;
    if (!propertyData.address || !propertyData.price) {
      throw new Error('Missing required property fields');
    }

    const result = await addProperty(supabaseId, propertyData);
    res.status(201).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Update property
router.put('/property/:propertyId', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { propertyId } = req.params;
    if (!propertyId) throw new Error('Missing property ID');

    const propertyData = req.body;
    if (Object.keys(propertyData).length === 0) {
      throw new Error('No update data provided');
    }

    const result = await updateProperty(supabaseId, propertyId, propertyData);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Get all properties
router.get('/properties', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const properties = await getLandlordProperties(supabaseId);
    res.status(200).json(properties);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Get specific property with all details including applications
router.get('/properties/:propertyId', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { propertyId } = req.params;
    if (!propertyId) throw new Error('Missing property ID');

    const property = await getLandlordProperty(supabaseId, propertyId);
    res.status(200).json(property);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Get all applications for a specific property
router.get('/properties/:propertyId/applications', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { propertyId } = req.params;
    if (!propertyId) throw new Error('Missing property ID');

    const { status } = req.query;
    const result = await getPropertyApplications(
      supabaseId, 
      propertyId, 
      status as 'Pending' | 'Approved' | 'Rejected' | undefined
    );
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Update application status (approve/reject)
router.put('/properties/:propertyId/applications/:applicationId', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { propertyId, applicationId } = req.params;
    const { status } = req.body;

    if (!['Approved', 'Rejected'].includes(status)) {
      throw new Error('Invalid status. Must be either Approved or Rejected');
    }

    const result = await updateApplicationStatus(
      supabaseId,
      propertyId,
      applicationId,
      status as 'Approved' | 'Rejected'
    );
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Add to existing routes
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const result = await updateLandlordProfile(supabaseId, req.body);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/bank-info', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const result = await updateLandlordBankInfo(supabaseId, req.body);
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

      const result = await uploadLandlordProfileImage(supabaseId, req.file, accessToken);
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

      const result = await deleteLandlordProfileImage(supabaseId);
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

    const result = await addApplicationNote(supabaseId, applicationId, { content });
    res.status(201).json(result);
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
    const result = await getApplicationNotes(supabaseId, applicationId);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Add tenant review
router.post('/tenants/:tenantId/reviews', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { tenantId } = req.params;
    const { rating, content, isPublic } = req.body;

    const result = await addTenantReview(supabaseId, {
      tenantId,
      rating,
      content,
      isPublic
    });
    res.status(201).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Get tenant reviews
router.get('/tenants/:tenantId/reviews', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { tenantId } = req.params;
    const result = await getTenantReviews(supabaseId, tenantId);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Get application documents
router.get('/applications/:applicationId/documents', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { applicationId } = req.params;
    const result = await getApplicationDocuments(supabaseId, applicationId);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router; 