import { Router } from 'express';
import {
  getAllProperties,
  searchProperties,
} from '../services/property.service';
import { authenticateToken } from '../middleware/auth.middleware';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

/**
 * @swagger
 * tags:
 *   name: Properties
 *   description: API endpoints for property management
 */

/**
 * @swagger
 * /api/properties:
 *   get:
 *     summary: Get all properties
 *     tags: [Properties]
 *     responses:
 *       200:
 *         description: List of properties retrieved successfully
 *       400:
 *         description: Bad request
 */
router.get('/', async (_req, res) => {
  try {
    const properties = await getAllProperties();
    res.status(200).json(properties);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/properties/search:
 *   post:
 *     summary: Search properties with filters
 *     tags: [Properties]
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
 *               bedrooms:
 *                 type: number
 *     responses:
 *       200:
 *         description: Filtered list of properties
 *       400:
 *         description: Bad request
 */
router.post('/search', async (req, res) => {
  try {
    const filters = req.body;
    const properties = await searchProperties(filters);
    res.status(200).json(properties);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/properties/{propertyId}/public:
 *   get:
 *     summary: Get public property details without authentication
 *     tags: [Properties]
 *     parameters:
 *       - in: path
 *         name: propertyId
 *         schema:
 *           type: string
 *         required: true
 *         description: ID of the property to retrieve
 *     responses:
 *       200:
 *         description: Property details retrieved successfully
 *       404:
 *         description: Property not found
 *       400:
 *         description: Bad request
 */
router.get('/:propertyId/public', async (req, res) => {
  try {
    const { propertyId } = req.params;
    if (!propertyId) throw new Error('Missing property ID');

    const property = await prisma.property.findUnique({
      where: { id: propertyId },
      include: {
        landlord: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            phone: true,
            profileImage: true
          }
        }
      }
    });

    if (!property) {
      return res.status(404).json({ error: 'Property not found' });
    }

    return res.status(200).json(property);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
});

// Protected routes below
router.use(authenticateToken);

/**
 * @swagger
 * components:
 *   schemas:
 *     Property:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         address:
 *           type: string
 *         price:
 *           type: number
 *         description:
 *           type: string
 *         isLeased:
 *           type: boolean
 *         landlordId:
 *           type: string
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

export default router; 