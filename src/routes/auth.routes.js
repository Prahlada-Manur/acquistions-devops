import { register, login, listUsers } from '#controllers/auth.controller.js';
import { verifyPermission } from '#middleware/permissions.middleware.js';
import express from 'express';

const router = express.Router();

router.post('/register', register);

router.post('/login', login);

router.get('/users', verifyPermission, listUsers);

router.post('/logout', (req, res) => {
  res.send('POST /api/auth/logout');
});

export default router;
