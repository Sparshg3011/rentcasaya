import { Router } from 'express';
import {
  getAllProperties,
  searchProperties,
  addToFavorites,
  getFavorites
} from '../services/property.service';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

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
 * /api/properties/favorites:
 *   post:
 *     summary: Add a property to favorites
 *     tags: [Properties]
 *     parameters:
 *       - in: header
 *         name: x-tenant-id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID of the tenant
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
 *       201:
 *         description: Property added to favorites successfully
 *       400:
 *         description: Bad request
 */
router.post('/favorites', async (req, res) => {
  try {
    const tenantId = req.header('x-tenant-id');
    if (!tenantId) throw new Error('Missing tenant ID');

    const { propertyId } = req.body;
    if (!propertyId) throw new Error('Missing property ID');

    const favorite = await addToFavorites(tenantId, propertyId);
    res.status(201).json(favorite);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/**
 * @swagger
 * /api/properties/favorites:
 *   get:
 *     summary: Get tenant's favorite properties
 *     tags: [Properties]
 *     parameters:
 *       - in: header
 *         name: x-tenant-id
 *         schema:
 *           type: string
 *         required: true
 *         description: ID of the tenant
 *     responses:
 *       200:
 *         description: List of favorite properties
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   id:
 *                     type: string
 *                   propertyId:
 *                     type: string
 *                   tenantId:
 *                     type: string
 *                   property:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       title:
 *                         type: string
 *                       description:
 *                         type: string
 *                       price:
 *                         type: number
 *       400:
 *         description: Bad request
 */
router.get('/favorites', async (req, res) => {
  try {
    const tenantId = req.header('x-tenant-id');
    if (!tenantId) throw new Error('Missing tenant ID');

    const favorites = await getFavorites(tenantId);
    res.status(200).json(favorites);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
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