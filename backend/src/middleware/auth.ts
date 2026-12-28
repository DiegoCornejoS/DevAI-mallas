import type { Request, Response, NextFunction } from 'express';
import type { Role } from '../domain/types.js';

export interface AuthenticatedRequest extends Request {
  role: Role;
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const roleHeader = req.header('X-Role');
  if (roleHeader !== 'admin' && roleHeader !== 'installer') {
    res.status(401).json({ error: 'unauthorized' });
    return;
  }
  (req as AuthenticatedRequest).role = roleHeader;
  next();
}

export function requireRole(allowed: Role[]) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const role = (req as AuthenticatedRequest).role;
    if (!allowed.includes(role)) {
      res.status(403).json({ error: 'forbidden' });
      return;
    }
    next();
  };
}
