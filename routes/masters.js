import { Router } from 'express';
import { listMasters } from '../controllers/mastersController.js';

const router = Router();

/**
 * @swagger
 * /masters:
 *   get:
 *     summary: List all masters with availability and active order count
 *     tags: [Masters]
 *     responses:
 *       200:
 *         description: List of all masters with their availability status and active order counts
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Master'
 */
router.get('/', listMasters);

export default router;


