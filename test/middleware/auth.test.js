const jwt = require('jsonwebtoken');
const { 
  authenticateToken, 
  requireRole, 
  requireOwnershipOrAdmin,
  authorizeUserOrAdmin,
  requireActiveUser,
  optionalAuth,
  verifyRefreshToken 
} = require('../../src/middleware/auth');
const User = require('../../src/models/User');

// Mock de User model
jest.mock('../../src/models/User');

describe('Auth Middleware', () => {
  let mockReq;
  let mockRes;
  let mockNext;

  beforeEach(() => {
    mockReq = {
      headers: {},
      cookies: {},
      params: {},
      body: {},
      user: null
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    mockNext = jest.fn();
    
    // Limpiar mocks
    jest.clearAllMocks();
  });

  describe('authenticateToken', () => {
    it('should authenticate user with Bearer token in headers', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        username: 'testuser',
        role: 'patient',
        is_active: true
      };

      mockReq.headers.authorization = 'Bearer valid-token';
      
      jwt.verify.mockReturnValue({ userId: 1 });
      User.findById.mockResolvedValue(mockUser);
      User.updateLastActivity.mockResolvedValue(true);

      await authenticateToken(mockReq, mockRes, mockNext);

      expect(jwt.verify).toHaveBeenCalledWith('valid-token', process.env.JWT_SECRET);
      expect(User.findById).toHaveBeenCalledWith(1);
      expect(User.updateLastActivity).toHaveBeenCalledWith(1);
      expect(mockReq.user).toEqual({
        id: 1,
        email: 'test@example.com',
        username: 'testuser',
        role: 'patient',
        isActive: true
      });
      expect(mockNext).toHaveBeenCalled();
    });

    it('should authenticate user with token in cookies', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        username: 'testuser',
        role: 'patient',
        is_active: true
      };

      mockReq.cookies = { accessToken: 'valid-token' };
      
      jwt.verify.mockReturnValue({ userId: 1 });
      User.findById.mockResolvedValue(mockUser);
      User.updateLastActivity.mockResolvedValue(true);

      await authenticateToken(mockReq, mockRes, mockNext);

      expect(jwt.verify).toHaveBeenCalledWith('valid-token', process.env.JWT_SECRET);
      expect(mockNext).toHaveBeenCalled();
    });

    it('should return 401 when no token provided', async () => {
      await authenticateToken(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Token de acceso requerido'
      });
      expect(mockNext).not.toHaveBeenCalled();
    });

    it('should return 401 when token is invalid', async () => {
      mockReq.headers.authorization = 'Bearer invalid-token';
      
      jwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await authenticateToken(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Token inválido'
      });
    });

    it('should return 401 when user not found', async () => {
      mockReq.headers.authorization = 'Bearer valid-token';
      
      jwt.verify.mockReturnValue({ userId: 1 });
      User.findById.mockResolvedValue(null);

      await authenticateToken(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Usuario no encontrado o inactivo'
      });
    });

    it('should return 401 when user is inactive', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        username: 'testuser',
        role: 'patient',
        is_active: false
      };

      mockReq.headers.authorization = 'Bearer valid-token';
      
      jwt.verify.mockReturnValue({ userId: 1 });
      User.findById.mockResolvedValue(mockUser);

      await authenticateToken(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Usuario no encontrado o inactivo'
      });
    });
  });

  describe('requireRole', () => {
    it('should allow access for user with required role', () => {
      mockReq.user = { role: 'admin' };
      
      const middleware = requireRole('admin');
      middleware(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should allow access for user with one of required roles', () => {
      mockReq.user = { role: 'doctor' };
      
      const middleware = requireRole('admin', 'doctor');
      middleware(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should return 401 when user not authenticated', () => {
      const middleware = requireRole('admin');
      middleware(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'No autenticado'
      });
    });

    it('should return 403 when user role insufficient', () => {
      mockReq.user = { role: 'patient' };
      
      const middleware = requireRole('admin');
      middleware(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Acceso denegado. Rol insuficiente'
      });
    });
  });

  describe('requireOwnershipOrAdmin', () => {
    it('should allow admin access to any resource', async () => {
      mockReq.user = { role: 'admin', id: 1 };
      mockReq.params = { id: '999' };

      const middleware = requireOwnershipOrAdmin();
      await middleware(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should allow user access to own resource', async () => {
      mockReq.user = { role: 'patient', id: 1 };
      mockReq.params = { id: '1' };

      const middleware = requireOwnershipOrAdmin();
      await middleware(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });

    it('should deny user access to other resource', async () => {
      mockReq.user = { role: 'patient', id: 1 };
      mockReq.params = { id: '999' };

      const middleware = requireOwnershipOrAdmin();
      await middleware(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(403);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Acceso denegado. Solo puedes acceder a tus propios recursos'
      });
    });

    it('should use custom parameter name', async () => {
      mockReq.user = { role: 'patient', id: 1 };
      mockReq.params = { userId: '1' };

      const middleware = requireOwnershipOrAdmin('userId');
      await middleware(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('authorizeUserOrAdmin', () => {
    it('should work as alias for requireOwnershipOrAdmin', async () => {
      mockReq.user = { role: 'admin', id: 1 };
      mockReq.params = { id: '999' };

      const middleware = authorizeUserOrAdmin();
      await middleware(mockReq, mockRes, mockNext);

      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('requireActiveUser', () => {
    it('should allow active user', async () => {
      const mockUser = {
        id: 1,
        is_active: true
      };

      mockReq.user = { id: 1 };
      User.findById.mockResolvedValue(mockUser);

      await requireActiveUser(mockReq, mockRes, mockNext);

      expect(User.findById).toHaveBeenCalledWith(1);
      expect(mockNext).toHaveBeenCalled();
    });

    it('should deny inactive user', async () => {
      const mockUser = {
        id: 1,
        is_active: false
      };

      mockReq.user = { id: 1 };
      User.findById.mockResolvedValue(mockUser);

      await requireActiveUser(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Usuario inactivo'
      });
    });
  });

  describe('optionalAuth', () => {
    it('should add user when valid token provided', async () => {
      const mockUser = {
        id: 1,
        email: 'test@example.com',
        username: 'testuser',
        role: 'patient',
        is_active: true
      };

      mockReq.headers.authorization = 'Bearer valid-token';
      
      jwt.verify.mockReturnValue({ userId: 1 });
      User.findById.mockResolvedValue(mockUser);
      User.updateLastActivity.mockResolvedValue(true);

      await optionalAuth(mockReq, mockRes, mockNext);

      expect(mockReq.user).toEqual({
        id: 1,
        email: 'test@example.com',
        username: 'testuser',
        role: 'patient',
        isActive: true
      });
      expect(mockNext).toHaveBeenCalled();
    });

    it('should continue without user when no token provided', async () => {
      await optionalAuth(mockReq, mockRes, mockNext);

      expect(mockReq.user).toBeNull();
      expect(mockNext).toHaveBeenCalled();
    });

    it('should continue without user when token invalid', async () => {
      mockReq.headers.authorization = 'Bearer invalid-token';
      
      jwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await optionalAuth(mockReq, mockRes, mockNext);

      expect(mockReq.user).toBeNull();
      expect(mockNext).toHaveBeenCalled();
    });
  });

  describe('verifyRefreshToken', () => {
    it('should verify valid refresh token', async () => {
      const mockUser = {
        id: 1,
        is_active: true
      };

      mockReq.body = { refreshToken: 'valid-refresh-token' };
      
      jwt.verify.mockReturnValue({ userId: 1 });
      User.verifyRefreshToken.mockResolvedValue(true);
      User.findById.mockResolvedValue(mockUser);

      await verifyRefreshToken(mockReq, mockRes, mockNext);

      expect(jwt.verify).toHaveBeenCalledWith('valid-refresh-token', process.env.JWT_REFRESH_SECRET);
      expect(User.verifyRefreshToken).toHaveBeenCalledWith(1, 'valid-refresh-token');
      expect(User.findById).toHaveBeenCalledWith(1);
      expect(mockReq.refreshUser).toEqual(mockUser);
      expect(mockNext).toHaveBeenCalled();
    });

    it('should return 400 when no refresh token provided', async () => {
      await verifyRefreshToken(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Refresh token requerido'
      });
    });

    it('should return 401 when refresh token invalid', async () => {
      mockReq.body = { refreshToken: 'invalid-refresh-token' };
      
      jwt.verify.mockImplementation(() => {
        throw new Error('Invalid token');
      });

      await verifyRefreshToken(mockReq, mockRes, mockNext);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Refresh token inválido'
      });
    });
  });
});
