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
  getApplicationDocuments,

  uploadPropertyPhotos,
  updatePropertyLeaseStatus,
} from '../services/landlord.service';
import { authenticateToken } from '../middleware/auth.middleware';
import multer from 'multer';
import { supabase } from '../lib/supabase';

const router = Router();

const propertyPhotosUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit for property photos
  }
}).array('photos', 10);
const profileImageUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit for profile images
  }}).single('image');

router.post('/signup', async (req, res) => {
  try {
    console.log('Received landlord signup request with:', {
      body: {
        ...req.body,
        password: req.body.password ? '[REDACTED]' : undefined
      },
      headers: {
        authorization: req.header('Authorization') ? 'Bearer [REDACTED]' : undefined,
        'content-type': req.header('Content-Type'),
      }
    });
    
    const { firstName, lastName, email, password, isOAuth } = req.body;
    
    // Validate required fields
    if (!firstName || !lastName || !email) {
      const missingFields = [];
      if (!firstName) missingFields.push('firstName');
      if (!lastName) missingFields.push('lastName');
      if (!email) missingFields.push('email');
      
      console.error('Missing required fields:', missingFields);
      return res.status(400).json({ 
        error: `Missing required fields: ${missingFields.join(', ')}` 
      });
    }

    // Only validate password for non-OAuth signups
    if (!isOAuth && !password) {
      console.error('Password required for non-OAuth signup');
      return res.status(400).json({ 
        error: 'Password is required for non-OAuth signup' 
      });
    }

    // Get access token from Authorization header for OAuth signups
    let accessToken;
    if (isOAuth) {
      const authHeader = req.header('Authorization');
      if (!authHeader) {
        console.error('No Authorization header for OAuth signup');
        return res.status(400).json({ 
          error: 'Authorization header is required for OAuth signup' 
        });
      }
      accessToken = authHeader.replace('Bearer ', '');
      console.log('Got access token for OAuth signup');
    }

    console.log('Creating landlord with:', { 
      firstName, 
      lastName, 
      email, 
      hasPassword: !!password,
      isOAuth,
      hasAccessToken: !!accessToken
    });
    
    const landlord = await signupLandlord({ firstName, lastName, email, password, isOAuth }, accessToken);
    console.log('Landlord created successfully:', {
      supabaseId: landlord.supabaseId,
      email: landlord.email
    });
    
    return res.status(201).json({ 
      landlordId: landlord.supabaseId, 
      message: 'Signup successful',
      token: accessToken // Return the token for OAuth signups
    });
  } catch (err: any) {
    console.error('Landlord signup error:', {
      message: err.message,
      stack: err.stack,
      details: err.details || err.error || err
    });
    return res.status(400).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await loginLandlord({ email, password });
    res.status(200).json(result);
  } catch (err: any) {
    res.status(401).json({ error: err.message });
  }
});

router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) throw new Error('Email is required');

    const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.NEXT_PUBLIC_CLIENT_URL}/reset-password`,
    });

    if (error) throw error;

    res.status(200).json({ 
      message: 'Password reset instructions have been sent to your email' 
    });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/auth/logout', authenticateToken, async (req, res) => {
  try {
    // Get the Supabase ID from the request header
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    // Return success response
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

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

router.post('/property', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const propertyData = req.body;
    
    // Validate required fields
    const requiredFields = [
      'address', 'city', 'state', 'postalCode', 'country',
      'price', 'propertyType', 'style', 'availableDate',
      'bedrooms', 'bathrooms', 'hasParking', 'heatingAndAC',
      'laundryType', 'hasMicrowave', 'hasRefrigerator', 'isPetFriendly'
    ];

    const missingFields = requiredFields.filter(field => !propertyData[field]);
    if (missingFields.length > 0) {
      throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
    }

    // Additional validation for specific property types
    if (['Apartment', 'Condo'].includes(propertyData.propertyType) && !propertyData.floorNumber) {
      throw new Error('Floor number is required for apartments and condos');
    }

    if (propertyData.hasParking && !propertyData.parkingSpaces) {
      throw new Error('Number of parking spaces is required when parking is available');
    }

    // Convert date string to Date object
    propertyData.availableDate = new Date(propertyData.availableDate);

    const result = await addProperty(supabaseId, propertyData);
    res.status(201).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/properties/:propertyId', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { propertyId } = req.params;
    if (!propertyId) throw new Error('Missing property ID');

    const propertyData = req.body;
    if (Object.keys(propertyData).length === 0) {
      throw new Error('No update data provided');
    }

    // Convert date string to Date object if provided
    if (propertyData.availableDate) {
      propertyData.availableDate = new Date(propertyData.availableDate);
    }

    // Validate parking spaces if parking status is being updated
    if (propertyData.hasParking !== undefined && propertyData.hasParking && !propertyData.parkingSpaces) {
      throw new Error('Number of parking spaces is required when parking is available');
    }

    // Validate floor number for apartments and condos if property type is being updated
    if (propertyData.propertyType && ['Apartment', 'Condo'].includes(propertyData.propertyType) && 
        !propertyData.floorNumber) {
      throw new Error('Floor number is required for apartments and condos');
    }

    const result = await updateProperty(supabaseId, propertyId, propertyData);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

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

    const { 
      bankName, 
      accountNumber, 
      routingNumber, 
      accountName,
      eTransferEmail,
      eTransferPhone,
      preferredPaymentMethod 
    } = req.body;

    // Validate based on preferred payment method
    if (preferredPaymentMethod === 'directDeposit') {
      if (!bankName || !accountNumber || !routingNumber || !accountName) {
        throw new Error('All direct deposit fields are required');
      }
    } else if (preferredPaymentMethod === 'eTransfer') {
      if (!eTransferEmail && !eTransferPhone) {
        throw new Error('Either e-transfer email or phone is required');
      }
    } else {
      throw new Error('Invalid payment method');
    }

    const result = await updateLandlordBankInfo(supabaseId, req.body);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/profile-image', 
  authenticateToken,
  (req, res, next) => {
    profileImageUpload(req, res, function(err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ 
            error: 'Profile image too large. Maximum size is 5MB. Please try a smaller image.' 
          });
        }
        return res.status(400).json({ 
          error: `Upload error: ${err.message}` 
        });
      }
      if (err) {
        return res.status(400).json({ 
          error: `Unknown upload error: ${err.message}` 
        });
      }
      return next();
    });
  }, 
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

router.get('/properties/:propertyId/applications', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { propertyId } = req.params;
    if (!propertyId) throw new Error('Missing property ID');

    const result = await getPropertyApplications(supabaseId, propertyId);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/properties/:propertyId/photos',
  authenticateToken,
  (req, res, next) => {
    propertyPhotosUpload(req, res, function(err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ 
            error: 'File too large. Maximum size is 50MB per photo.' 
          });
        }
        return res.status(400).json({ 
          error: `Upload error: ${err.message}` 
        });
      }
      if (err) {
        return res.status(400).json({ 
          error: `Unknown upload error: ${err.message}` 
        });
      }
      return next();
    });
  },
  async (req, res) => {
    try {
      const supabaseId = req.header('x-supabase-id');
      if (!supabaseId) throw new Error('Missing Supabase ID');

      const { propertyId } = req.params;
      if (!propertyId) throw new Error('Missing property ID');

      if (!req.files || !Array.isArray(req.files) || req.files.length === 0) {
        throw new Error('No photos provided');
      }

      const accessToken = req.header('Authorization')?.replace('Bearer ', '');
      if (!accessToken) throw new Error('No access token provided');

      const result = await uploadPropertyPhotos(supabaseId, propertyId, req.files, accessToken);
      res.status(200).json(result);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
);

router.delete('/properties/:propertyId', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { propertyId } = req.params;
    if (!propertyId) throw new Error('Missing property ID');

    const result = await deleteProperty(supabaseId, propertyId);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.post('/properties', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const propertyData = req.body;
    const result = await addProperty(supabaseId, propertyData);
    res.status(201).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

router.put('/properties/:propertyId/lease', authenticateToken, async (req, res) => {
  try {
    const supabaseId = req.header('x-supabase-id');
    if (!supabaseId) throw new Error('Missing Supabase ID');

    const { propertyId } = req.params;
    const { isLeased } = req.body;

    if (typeof isLeased !== 'boolean') {
      throw new Error('isLeased must be a boolean value');
    }

    const result = await updatePropertyLeaseStatus(supabaseId, propertyId, isLeased);
    res.status(200).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

export default router; 