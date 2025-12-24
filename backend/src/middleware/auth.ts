import { Request, Response, NextFunction } from 'express';

export interface AuthenticatedRequest extends Request {
  user?: any;
}

// Decode JWT without verification (Keycloak already signed it)
function decodeJwt(token: string): any {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }
    
    const payload = parts[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = Buffer.from(base64, 'base64').toString('utf8');
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('JWT decode error:', error);
    return null;
  }
}

// Validate JWT structure and expiration
function validateJwt(decoded: any): boolean {
  if (!decoded) return false;
  
  // Check required fields
  if (!decoded.sub || !decoded.exp || !decoded.iss) {
    console.log('JWT missing required fields');
    return false;
  }
  
  // Check expiration
  const now = Math.floor(Date.now() / 1000);
  if (decoded.exp < now) {
    console.log('JWT expired');
    return false;
  }
  
  // Check issuer contains our realm
  if (!decoded.iss.includes('/realms/todo-realm')) {
    console.log('JWT issuer mismatch');
    return false;
  }
  
  return true;
}

export const authenticate = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const token = authHeader.substring(7);
    
    // Decode the JWT
    const decoded = decodeJwt(token);
    
    // Validate the JWT
    if (!validateJwt(decoded)) {
      return res.status(401).json({ error: 'Invalid or expired token' });
    }

    // Extract user information from the token
    req.user = {
      id: decoded.sub,
      email: decoded.email || '',
      name: decoded.name || decoded.preferred_username || '',
      roles: decoded.realm_access?.roles || [],
    };

    console.log('Authenticated user:', req.user.email, 'Roles:', req.user.roles);
    next();
  } catch (error) {
    console.error('Authentication error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
};