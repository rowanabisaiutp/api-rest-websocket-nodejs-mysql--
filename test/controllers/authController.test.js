const AuthController = require('../../src/controllers/authController');
const User = require('../../src/models/User');
const jwt = require('jsonwebtoken');

// Mock de User model
jest.mock('../../src/models/User');

describe('AuthController', () => {
  let mockReq;
  let mockRes;

  beforeEach(() => {
    mockReq = {
      body: {},
      cookies: {},
      user: null
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      cookie: jest.fn().mockReturnThis(),
      clearCookie: jest.fn().mockReturnThis()
    };
    
    // Limpiar mocks
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('should login successfully with email', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'patient',
        is_active: true
      };

      mockReq.body = {
        email: 'test@example.com',
        password: 'password123'
      };

      User.login.mockResolvedValue({
        success: true,
        user: mockUser
      });

      await AuthController.login(mockReq, mockRes);

      expect(User.login).toHaveBeenCalledWith('test@example.com', 'password123');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'Login exitoso'
        })
      );
    });

    it('should login successfully with username', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'patient',
        is_active: true
      };

      mockReq.body = {
        username: 'testuser',
        password: 'password123'
      };

      User.login.mockResolvedValue({
        success: true,
        user: mockUser
      });

      await AuthController.login(mockReq, mockRes);

      expect(User.login).toHaveBeenCalledWith('testuser', 'password123');
      expect(mockRes.status).toHaveBeenCalledWith(200);
    });

    it('should return 400 when no email or username provided', async () => {
      mockReq.body = {
        password: 'password123'
      };

      await AuthController.login(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Debe proporcionar email o nombre de usuario y contraseña'
      });
    });

    it('should return 400 when no password provided', async () => {
      mockReq.body = {
        email: 'test@example.com'
      };

      await AuthController.login(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Debe proporcionar email o nombre de usuario y contraseña'
      });
    });

    it('should return 401 when login fails', async () => {
      mockReq.body = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };

      User.login.mockResolvedValue({
        success: false,
        message: 'Credenciales inválidas'
      });

      await AuthController.login(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Credenciales inválidas'
      });
    });

    it('should handle login errors gracefully', async () => {
      mockReq.body = {
        email: 'test@example.com',
        password: 'password123'
      };

      User.login.mockRejectedValue(new Error('Database error'));

      await AuthController.login(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Error interno del servidor'
      });
    });
  });

  describe('refreshToken', () => {
    it('should refresh token successfully', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'patient'
      };

      mockReq.body = {
        refreshToken: 'valid-refresh-token'
      };

      mockReq.refreshUser = mockUser;

      // Mock JWT sign
      const originalSign = jwt.sign;
      jwt.sign = jest.fn().mockReturnValue('new-access-token');

      await AuthController.refreshToken(mockReq, mockRes);

      expect(jwt.sign).toHaveBeenCalledWith(
        { userId: 1, role: 'patient' },
        process.env.JWT_SECRET,
        { expiresIn: '15m' }
      );
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Token renovado exitosamente',
        accessToken: 'new-access-token'
      });

      // Restaurar jwt.sign original
      jwt.sign = originalSign;
    });

    it('should return 400 when no refresh token provided', async () => {
      await AuthController.refreshToken(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Refresh token requerido'
      });
    });
  });

  describe('logout', () => {
    it('should logout successfully', async () => {
      mockReq.user = { id: 1 };

      await AuthController.logout(mockReq, mockRes);

      expect(mockRes.clearCookie).toHaveBeenCalledWith('accessToken');
      expect(mockRes.clearCookie).toHaveBeenCalledWith('refreshToken');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Logout exitoso'
      });
    });
  });

  describe('logoutAllDevices', () => {
    it('should logout from all devices successfully', async () => {
      mockReq.user = { id: 1 };

      await AuthController.logoutAllDevices(mockReq, mockRes);

      expect(mockRes.clearCookie).toHaveBeenCalledWith('accessToken');
      expect(mockRes.clearCookie).toHaveBeenCalledWith('refreshToken');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Logout de todos los dispositivos exitoso'
      });
    });
  });

  describe('verifyAuth', () => {
    it('should verify authentication successfully', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'patient'
      };

      mockReq.user = mockUser;

      await AuthController.verifyAuth(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Usuario autenticado',
        user: mockUser
      });
    });

    it('should return 401 when user not authenticated', async () => {
      await AuthController.verifyAuth(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(401);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'No autenticado'
      });
    });
  });

  describe('getSessionInfo', () => {
    it('should return session information successfully', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'patient'
      };

      mockReq.user = mockUser;

      await AuthController.getSessionInfo(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Información de sesión obtenida',
        session: {
          userId: 1,
          username: 'testuser',
          email: 'test@example.com',
          role: 'patient',
          isActive: true
        }
      });
    });
  });

  describe('changePassword', () => {
    it('should change password successfully', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser'
      };

      mockReq.user = mockUser;
      mockReq.body = {
        currentPassword: 'oldpassword',
        newPassword: 'newpassword123'
      };

      User.verifyPassword.mockResolvedValue(true);
      User.updatePassword.mockResolvedValue(true);

      await AuthController.changePassword(mockReq, mockRes);

      expect(User.verifyPassword).toHaveBeenCalledWith('oldpassword', expect.any(String));
      expect(User.updatePassword).toHaveBeenCalledWith(1, 'newpassword123');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Contraseña cambiada exitosamente'
      });
    });

    it('should return 400 when current password is wrong', async () => {
      mockReq.user = { id: 1 };
      mockReq.body = {
        currentPassword: 'wrongpassword',
        newPassword: 'newpassword123'
      };

      User.verifyPassword.mockResolvedValue(false);

      await AuthController.changePassword(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Contraseña actual incorrecta'
      });
    });

    it('should return 400 when new password is too short', async () => {
      mockReq.user = { id: 1 };
      mockReq.body = {
        currentPassword: 'oldpassword',
        newPassword: '123'
      };

      await AuthController.changePassword(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'La nueva contraseña debe tener al menos 6 caracteres'
      });
    });
  });

  describe('requestPasswordReset', () => {
    it('should request password reset successfully', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com'
      };

      mockReq.body = {
        email: 'test@example.com'
      };

      User.findByEmail.mockResolvedValue(mockUser);

      await AuthController.requestPasswordReset(mockReq, mockRes);

      expect(User.findByEmail).toHaveBeenCalledWith('test@example.com');
      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Si el email existe, se enviará un enlace de restablecimiento'
      });
    });

    it('should return success even when email does not exist (security)', async () => {
      mockReq.body = {
        email: 'nonexistent@example.com'
      };

      User.findByEmail.mockResolvedValue(null);

      await AuthController.requestPasswordReset(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Si el email existe, se enviará un enlace de restablecimiento'
      });
    });

    it('should return 400 when no email provided', async () => {
      await AuthController.requestPasswordReset(mockReq, mockRes);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Email requerido'
      });
    });
  });
});
