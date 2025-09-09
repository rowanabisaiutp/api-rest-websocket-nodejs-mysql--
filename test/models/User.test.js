const User = require('../../src/models/User');
const { query } = require('../../src/config/database');

// Mock de bcrypt
jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

const bcrypt = require('bcryptjs');

describe('User Model', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new user successfully', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123',
        role: 'patient'
      };

      const hashedPassword = 'hashedPassword123';
      bcrypt.hash.mockResolvedValue(hashedPassword);
      
      query.mockResolvedValue({ insertId: 1 });

      const result = await User.create(userData);

      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
      expect(query).toHaveBeenCalledWith(
        'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
        ['testuser', 'test@example.com', hashedPassword, 'patient']
      );
      expect(result).toBe(1);
    });

    it('should create user with default role when not specified', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      };

      bcrypt.hash.mockResolvedValue('hashedPassword123');
      query.mockResolvedValue({ insertId: 2 });

      const result = await User.create(userData);

      expect(query).toHaveBeenCalledWith(
        'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
        ['testuser', 'test@example.com', 'hashedPassword123', 'patient']
      );
      expect(result).toBe(2);
    });

    it('should throw error when database query fails', async () => {
      const userData = {
        username: 'testuser',
        email: 'test@example.com',
        password: 'password123'
      };

      bcrypt.hash.mockResolvedValue('hashedPassword123');
      query.mockRejectedValue(new Error('Database error'));

      await expect(User.create(userData)).rejects.toThrow('Error creando usuario: Database error');
    });
  });

  describe('findByEmail', () => {
    it('should find user by email successfully', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'patient'
      };

      query.mockResolvedValue([mockUser]);

      const result = await User.findByEmail('test@example.com');

      expect(query).toHaveBeenCalledWith('SELECT * FROM users WHERE email = ?', ['test@example.com']);
      expect(result).toEqual(mockUser);
    });

    it('should return null when user not found', async () => {
      query.mockResolvedValue([]);

      const result = await User.findByEmail('nonexistent@example.com');

      expect(result).toBeNull();
    });
  });

  describe('findByUsername', () => {
    it('should find user by username successfully', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'patient'
      };

      query.mockResolvedValue([mockUser]);

      const result = await User.findByUsername('testuser');

      expect(query).toHaveBeenCalledWith('SELECT * FROM users WHERE username = ?', ['testuser']);
      expect(result).toEqual(mockUser);
    });
  });

  describe('findById', () => {
    it('should find user by ID successfully', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'patient',
        is_active: true,
        created_at: '2024-01-01'
      };

      query.mockResolvedValue([mockUser]);

      const result = await User.findById(1);

      expect(query).toHaveBeenCalledWith(
        'SELECT id, username, email, role, is_active, created_at FROM users WHERE id = ?',
        [1]
      );
      expect(result).toEqual(mockUser);
    });
  });

  describe('verifyPassword', () => {
    it('should verify password successfully', async () => {
      bcrypt.compare.mockResolvedValue(true);

      const result = await User.verifyPassword('password123', 'hashedPassword123');

      expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashedPassword123');
      expect(result).toBe(true);
    });

    it('should return false for invalid password', async () => {
      bcrypt.compare.mockResolvedValue(false);

      const result = await User.verifyPassword('wrongpassword', 'hashedPassword123');

      expect(result).toBe(false);
    });
  });

  describe('login', () => {
    it('should login successfully with email', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        password: 'hashedPassword123',
        role: 'patient',
        is_active: true
      };

      query.mockResolvedValue([mockUser]);
      bcrypt.compare.mockResolvedValue(true);

      const result = await User.login('test@example.com', 'password123');

      expect(result.success).toBe(true);
      expect(result.user).toEqual({
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'patient',
        is_active: true
      });
      expect(result.user.password).toBeUndefined();
    });

    it('should login successfully with username', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        password: 'hashedPassword123',
        role: 'patient',
        is_active: true
      };

      query.mockResolvedValue([mockUser]);
      bcrypt.compare.mockResolvedValue(true);

      const result = await User.login('testuser', 'password123');

      expect(result.success).toBe(true);
      expect(result.user.username).toBe('testuser');
    });

    it('should fail login with invalid credentials', async () => {
      query.mockResolvedValue([]);

      const result = await User.login('nonexistent@example.com', 'password123');

      expect(result.success).toBe(false);
      expect(result.message).toBe('Credenciales inválidas');
    });

    it('should fail login with wrong password', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        password: 'hashedPassword123',
        role: 'patient',
        is_active: true
      };

      query.mockResolvedValue([mockUser]);
      bcrypt.compare.mockResolvedValue(false);

      const result = await User.login('test@example.com', 'wrongpassword');

      expect(result.success).toBe(false);
      expect(result.message).toBe('Credenciales inválidas');
    });

    it('should fail login with inactive user', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        password: 'hashedPassword123',
        role: 'patient',
        is_active: false
      };

      query.mockResolvedValue([mockUser]);
      bcrypt.compare.mockResolvedValue(true);

      const result = await User.login('test@example.com', 'password123');

      expect(result.success).toBe(false);
      expect(result.message).toBe('Usuario desactivado');
    });
  });

  describe('updateLastActivity', () => {
    it('should update last activity successfully', async () => {
      query.mockResolvedValue({ affectedRows: 1 });

      const result = await User.updateLastActivity(1);

      expect(query).toHaveBeenCalledWith('UPDATE users SET last_activity = NOW() WHERE id = ?', [1]);
      expect(result).toBe(true);
    });

    it('should handle database error gracefully', async () => {
      query.mockRejectedValue(new Error('Database error'));

      const result = await User.updateLastActivity(1);

      expect(result).toBe(false);
    });
  });

  describe('verifyRefreshToken', () => {
    it('should verify refresh token successfully', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'patient',
        is_active: true
      };

      query.mockResolvedValue([mockUser]);

      const result = await User.verifyRefreshToken(1, 'refreshToken123');

      expect(result).toBe(true);
    });

    it('should return false for inactive user', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'patient',
        is_active: false
      };

      query.mockResolvedValue([mockUser]);

      const result = await User.verifyRefreshToken(1, 'refreshToken123');

      expect(result).toBe(false);
    });
  });

  describe('findByIdentifier', () => {
    it('should find user by email identifier', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'patient'
      };

      query.mockResolvedValue([mockUser]);

      const result = await User.findByIdentifier('test@example.com');

      expect(result).toEqual(mockUser);
    });

    it('should find user by username identifier', async () => {
      const mockUser = {
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        role: 'patient'
      };

      query.mockResolvedValue([mockUser]);

      const result = await User.findByIdentifier('testuser');

      expect(result).toEqual(mockUser);
    });
  });
});
