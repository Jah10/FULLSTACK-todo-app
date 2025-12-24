import express from 'express';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';

const router = express.Router();

router.use(authenticate);

router.get('/me', (req: AuthenticatedRequest, res) => {
  res.json(req.user);
});

export default router;