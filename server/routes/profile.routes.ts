import { Router, Response, Request, RequestHandler } from 'express';
import { prisma } from '../models/prisma';
import { Tenant, Landlord } from '@prisma/client';
import { supabase } from '../lib/supabase';

// Extend Request type to include user property
interface AuthenticatedRequest extends Request {
  user: {
    supabaseId: string;
  };
}

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Profiles
 *   description: API endpoints for managing tenant and landlord profiles
 */

// Debug middleware to log all requests
router.use((req, _res, next) => {
  console.log(`Profile Route: ${req.method} ${req.path}`);
  next();
});

// Middleware to verify token and get supabaseId
const authMiddleware: RequestHandler = async (req, res, next) => {
  console.log('Auth middleware called');
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      console.log('No token provided');
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    console.log('Token received:', token.substring(0, 10) + '...');
    
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      console.log('Invalid token:', error);
      return res.status(401).json({ error: 'Invalid token' });
    }

    // Add supabaseId to request object
    (req as AuthenticatedRequest).user = { supabaseId: user.id };
    console.log('Auth successful for user:', user.id);
    return next();
  } catch (error) {
    console.error('Auth error:', error);
    return res.status(401).json({ error: 'Authentication failed' });
  }
};

/**
 * @swagger
 * /api/profile/tenant:
 *   put:
 *     summary: Update tenant profile
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               phone:
 *                 type: string
 *               ssn:
 *                 type: string
 *               dateOfBirth:
 *                 type: string
 *                 format: date
 *               currentAddress:
 *                 type: string
 *               occupation:
 *                 type: string
 *               income:
 *                 type: number
 *               preferredMoveInDate:
 *                 type: string
 *                 format: date
 *               bio:
 *                 type: string
 *               linkedinUrl:
 *                 type: string
 *               facebookUrl:
 *                 type: string
 *               instagramUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
const updateTenantProfileHandler: RequestHandler = async (req, res) => {
  console.log('Update tenant profile handler called');
  try {
    const supabaseId = (req as AuthenticatedRequest).user.supabaseId;
    console.log('Updating profile for tenant:', supabaseId);
    const updateData = req.body;

    // List of allowed fields for tenant profile update
    const allowedFields = [
      'firstName',
      'lastName',
      'phone',
      'ssn',
      'dateOfBirth',
      'currentAddress',
      'occupation',
      'income',
      'preferredMoveInDate',
      'bio',
      'linkedinUrl',
      'facebookUrl',
      'instagramUrl'
    ];

    // Filter out any fields that are not allowed and convert dates
    const filteredData = Object.keys(updateData)
      .filter(key => allowedFields.includes(key))
      .reduce((obj: any, key) => {
        // Convert preferredMoveInDate to ISO format if it exists
        if (key === 'preferredMoveInDate' && updateData[key]) {
          obj[key] = new Date(updateData[key]).toISOString();
        } else if (key === 'dateOfBirth' && updateData[key]) {
          obj[key] = new Date(updateData[key]).toISOString();
        } else {
          obj[key] = updateData[key];
        }
        return obj;
      }, {});

    // Update tenant profile
    const updatedTenant = await prisma.tenant.update({
      where: { supabaseId },
      data: {
        ...filteredData,
        updatedAt: new Date()
      }
    });

    // Format dates for response
    const formattedTenant = {
      ...updatedTenant,
      preferredMoveInDate: updatedTenant.preferredMoveInDate ? new Date(updatedTenant.preferredMoveInDate).toISOString() : null,
      dateOfBirth: updatedTenant.dateOfBirth ? new Date(updatedTenant.dateOfBirth).toISOString() : null
    };

    return res.json({
      success: true,
      data: {
        profile: {
          firstName: formattedTenant.firstName,
          lastName: formattedTenant.lastName,
          phone: formattedTenant.phone,
          occupation: formattedTenant.occupation,
          income: formattedTenant.income,
          preferredMoveInDate: formattedTenant.preferredMoveInDate,
          bio: formattedTenant.bio,
          socialLinks: {
            linkedin: formattedTenant.linkedinUrl,
            facebook: formattedTenant.facebookUrl,
            instagram: formattedTenant.instagramUrl
          },
          // Only return sensitive info if it exists
          ...(formattedTenant.ssn && { ssn: '***-**-' + formattedTenant.ssn.slice(-4) }),
          ...(formattedTenant.dateOfBirth && { dateOfBirth: formattedTenant.dateOfBirth }),
          ...(formattedTenant.currentAddress && { currentAddress: formattedTenant.currentAddress })
        }
      }
    });
  } catch (error) {
    console.error('Error updating tenant profile:', error);
    return res.status(500).json({ error: 'Failed to update tenant profile' });
  }
};

/**
 * @swagger
 * /api/profile/landlord:
 *   put:
 *     summary: Update landlord profile
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               phone:
 *                 type: string
 *               companyName:
 *                 type: string
 *               businessAddress:
 *                 type: string
 *               taxId:
 *                 type: string
 *               bio:
 *                 type: string
 *               yearsOfExperience:
 *                 type: number
 *               linkedinUrl:
 *                 type: string
 *               facebookUrl:
 *                 type: string
 *               instagramUrl:
 *                 type: string
 *               websiteUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
const updateLandlordProfileHandler: RequestHandler = async (req, res) => {
  try {
    const supabaseId = (req as AuthenticatedRequest).user.supabaseId;
    const updateData = req.body;

    // List of allowed fields for landlord profile update
    const allowedFields = [
      'firstName',
      'lastName',
      'phone',
      'companyName',
      'businessAddress',
      'taxId',
      'bio',
      'yearsOfExperience',
      'linkedinUrl',
      'facebookUrl',
      'instagramUrl',
      'websiteUrl'
    ];

    // Filter out any fields that are not allowed
    const filteredData = Object.keys(updateData)
      .filter(key => allowedFields.includes(key))
      .reduce((obj: any, key) => {
        obj[key] = updateData[key];
        return obj;
      }, {});

    // Update landlord profile
    const updatedLandlord = await prisma.landlord.update({
      where: { supabaseId },
      data: {
        ...filteredData,
        updatedAt: new Date()
      }
    });

    return res.json({
      success: true,
      data: {
        profile: {
          firstName: updatedLandlord.firstName,
          lastName: updatedLandlord.lastName,
          phone: updatedLandlord.phone,
          companyName: updatedLandlord.companyName,
          businessAddress: updatedLandlord.businessAddress,
          bio: updatedLandlord.bio,
          yearsOfExperience: updatedLandlord.yearsOfExperience,
          socialLinks: {
            linkedin: updatedLandlord.linkedinUrl,
            facebook: updatedLandlord.facebookUrl,
            instagram: updatedLandlord.instagramUrl,
            website: updatedLandlord.websiteUrl
          }
        }
      }
    });
  } catch (error) {
    console.error('Error updating landlord profile:', error);
    return res.status(500).json({ error: 'Failed to update landlord profile' });
  }
};

/**
 * @swagger
 * /api/profile/tenant:
 *   get:
 *     summary: Get tenant profile
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     profile:
 *                       type: object
 *                       properties:
 *                         firstName:
 *                           type: string
 *                         lastName:
 *                           type: string
 *                         email:
 *                           type: string
 *                         phone:
 *                           type: string
 *                         occupation:
 *                           type: string
 *                         income:
 *                           type: number
 *                         preferredMoveInDate:
 *                           type: string
 *                           format: date
 *                         bio:
 *                           type: string
 *                         socialLinks:
 *                           type: object
 *                           properties:
 *                             linkedin:
 *                               type: string
 *                             facebook:
 *                               type: string
 *                             instagram:
 *                               type: string
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Tenant not found
 *       500:
 *         description: Server error
 */
const getTenantProfileHandler: RequestHandler = async (req, res) => {
  try {
    const supabaseId = (req as AuthenticatedRequest).user.supabaseId;

    const tenant = await prisma.tenant.findUnique({
      where: { supabaseId }
    });

    if (!tenant) {
      return res.status(404).json({ error: 'Tenant not found' });
    }

    return res.json({
      success: true,
      data: {
        profile: {
          firstName: tenant.firstName,
          lastName: tenant.lastName,
          email: tenant.email,
          phone: tenant.phone,
          occupation: tenant.occupation,
          income: tenant.income,
          preferredMoveInDate: tenant.preferredMoveInDate,
          bio: tenant.bio,
          socialLinks: {
            linkedin: tenant.linkedinUrl,
            facebook: tenant.facebookUrl,
            instagram: tenant.instagramUrl
          },
          // Only return sensitive info if it exists
          ...(tenant.ssn && { ssn: '***-**-' + tenant.ssn.slice(-4) }),
          ...(tenant.dateOfBirth && { dateOfBirth: tenant.dateOfBirth }),
          ...(tenant.currentAddress && { currentAddress: tenant.currentAddress })
        }
      }
    });
  } catch (error) {
    console.error('Error getting tenant profile:', error);
    return res.status(500).json({ error: 'Failed to get tenant profile' });
  }
};

/**
 * @swagger
 * /api/profile/landlord:
 *   get:
 *     summary: Get landlord profile
 *     tags: [Profiles]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     profile:
 *                       type: object
 *                       properties:
 *                         firstName:
 *                           type: string
 *                         lastName:
 *                           type: string
 *                         email:
 *                           type: string
 *                         phone:
 *                           type: string
 *                         companyName:
 *                           type: string
 *                         businessAddress:
 *                           type: string
 *                         bio:
 *                           type: string
 *                         yearsOfExperience:
 *                           type: number
 *                         socialLinks:
 *                           type: object
 *                           properties:
 *                             linkedin:
 *                               type: string
 *                             facebook:
 *                               type: string
 *                             instagram:
 *                               type: string
 *                             website:
 *                               type: string
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Landlord not found
 *       500:
 *         description: Server error
 */
const getLandlordProfileHandler: RequestHandler = async (req, res) => {
  try {
    const supabaseId = (req as AuthenticatedRequest).user.supabaseId;

    const landlord = await prisma.landlord.findUnique({
      where: { supabaseId }
    });

    if (!landlord) {
      return res.status(404).json({ error: 'Landlord not found' });
    }

    return res.json({
      success: true,
      data: {
        profile: {
          firstName: landlord.firstName,
          lastName: landlord.lastName,
          email: landlord.email,
          phone: landlord.phone,
          companyName: landlord.companyName,
          businessAddress: landlord.businessAddress,
          bio: landlord.bio,
          yearsOfExperience: landlord.yearsOfExperience,
          socialLinks: {
            linkedin: landlord.linkedinUrl,
            facebook: landlord.facebookUrl,
            instagram: landlord.instagramUrl,
            website: landlord.websiteUrl
          }
        }
      }
    });
  } catch (error) {
    console.error('Error getting landlord profile:', error);
    return res.status(500).json({ error: 'Failed to get landlord profile' });
  }
};

// Register routes
router.put('/tenant', authMiddleware, updateTenantProfileHandler);
router.put('/landlord', authMiddleware, updateLandlordProfileHandler);
router.get('/tenant', authMiddleware, getTenantProfileHandler);
router.get('/landlord', authMiddleware, getLandlordProfileHandler);

export default router; 