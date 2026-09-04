import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { requireAuth, AuthRequest } from '../middleware/auth';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'ai_platform_dev_secret_change_in_prod';
const ACCESS_TOKEN_EXPIRES_IN = '1h';
const REFRESH_TOKEN_EXPIRES_IN = '7d';

// Mock user lookup
const DEMO_USERS: Record<string, any> = {
  'creator@ai-platform.studio': {
    id: 1,
    email: 'creator@ai-platform.studio',
    name: 'Creative Studio User',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=creator',
    role: 1,
  },
};

router.post('/login', (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required' });
  }

  // Get or construct user
  const user = DEMO_USERS[email] || {
    id: Date.now(),
    email,
    name: email.split('@')[0],
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
    role: 1,
  };

  const payload = {
    sub: user.id,
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };

  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRES_IN });
  const refreshToken = jwt.sign({ ...payload, token_type: 'refresh' }, JWT_SECRET, {
    expiresIn: REFRESH_TOKEN_EXPIRES_IN,
  });

  return res.json({
    success: true,
    data: {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      access_token: accessToken,
      refresh_token: refreshToken,
      expire_time: 3600,
    },
  });
});

router.post('/refresh', (req: Request, res: Response) => {
  const { refresh_token } = req.body;

  if (!refresh_token) {
    return res.status(400).json({ success: false, message: 'Refresh token is required' });
  }

  try {
    const decoded = jwt.verify(refresh_token, JWT_SECRET) as any;
    if (decoded.token_type !== 'refresh') {
      return res.status(401).json({ success: false, message: 'Invalid refresh token type' });
    }

    const payload = {
      sub: decoded.id || decoded.sub,
      id: decoded.id || decoded.sub,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role,
    };

    const newAccessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRES_IN });
    const newRefreshToken = jwt.sign({ ...payload, token_type: 'refresh' }, JWT_SECRET, {
      expiresIn: REFRESH_TOKEN_EXPIRES_IN,
    });

    return res.json({
      success: true,
      data: {
        access_token: newAccessToken,
        refresh_token: newRefreshToken,
        expire_time: 3600,
      },
    });
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Refresh token expired or invalid' });
  }
});

router.get('/me', requireAuth, (req: AuthRequest, res: Response) => {
  const user = req.user;
  return res.json({
    success: true,
    data: {
      id: user?.id || user?.sub,
      email: user?.email,
      name: user?.name,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email || 'default'}`,
    },
  });
});

export default router;
