import { Router } from 'express';
import {
  getAllProperties,
  searchProperties,
  addToFavorites,
  getFavorites
} from '../services/property.service';

const router = Router();

// Get all properties
router.get('/', async (_req, res) => {
  try {
    const properties = await getAllProperties();
    res.status(200).json(properties);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Search properties with filters
router.post('/search', async (req, res) => {
  try {
    const filters = req.body;
    const properties = await searchProperties(filters);
    res.status(200).json(properties);
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

// Add to favorites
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

// Get favorites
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

export default router; 