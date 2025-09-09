const utils = require('../../src/utils/utils');

// Mock de bcrypt
jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
  genSalt: jest.fn()
}));

const bcrypt = require('bcryptjs');

// Mock de crypto
jest.mock('crypto', () => ({
  randomBytes: jest.fn(),
  createHash: jest.fn(() => ({
    update: jest.fn().mockReturnThis(),
    digest: jest.fn().mockReturnValue('hashed-value')
  }))
}));

const crypto = require('crypto');

// Mock de jwt
jest.mock('jsonwebtoken', () => ({
  sign: jest.fn(),
  verify: jest.fn()
}));

const jwt = require('jsonwebtoken');

describe('Utils Functions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Database Utils', () => {
    it('should execute query successfully', async () => {
      const mockQuery = jest.fn().mockResolvedValue([{ id: 1, name: 'test' }]);
      const mockDb = { query: mockQuery };

      const result = await utils.executeQuery(mockDb, 'SELECT * FROM test', [1]);

      expect(mockQuery).toHaveBeenCalledWith('SELECT * FROM test', [1]);
      expect(result).toEqual([{ id: 1, name: 'test' }]);
    });

    it('should handle database errors gracefully', async () => {
      const mockQuery = jest.fn().mockRejectedValue(new Error('Database error'));
      const mockDb = { query: mockQuery };

      await expect(utils.executeQuery(mockDb, 'SELECT * FROM test', [1]))
        .rejects.toThrow('Database error');
    });
  });

  describe('Validation Utils', () => {
    describe('validateRequiredFields', () => {
      it('should return true for valid required fields', () => {
        const data = { name: 'test', email: 'test@example.com' };
        const requiredFields = ['name', 'email'];

        const result = utils.validateRequiredFields(data, requiredFields);

        expect(result).toBe(true);
      });

      it('should return false for missing required fields', () => {
        const data = { name: 'test' };
        const requiredFields = ['name', 'email'];

        const result = utils.validateRequiredFields(data, requiredFields);

        expect(result).toBe(false);
      });

      it('should return false for empty required fields', () => {
        const data = { name: '', email: 'test@example.com' };
        const requiredFields = ['name', 'email'];

        const result = utils.validateRequiredFields(data, requiredFields);

        expect(result).toBe(false);
      });
    });

    describe('validateEmail', () => {
      it('should validate correct email formats', () => {
        expect(utils.validateEmail('test@example.com')).toBe(true);
        expect(utils.validateEmail('user.name@domain.co.uk')).toBe(true);
        expect(utils.validateEmail('test+tag@example.org')).toBe(true);
      });

      it('should reject invalid email formats', () => {
        expect(utils.validateEmail('invalid-email')).toBe(false);
        expect(utils.validateEmail('test@')).toBe(false);
        expect(utils.validateEmail('@example.com')).toBe(false);
        expect(utils.validateEmail('test@example')).toBe(false);
      });
    });

    describe('validatePhone', () => {
      it('should validate correct phone formats', () => {
        expect(utils.validatePhone('+1234567890')).toBe(true);
        expect(utils.validatePhone('123-456-7890')).toBe(true);
        expect(utils.validatePhone('(123) 456-7890')).toBe(true);
        expect(utils.validatePhone('123.456.7890')).toBe(true);
      });

      it('should reject invalid phone formats', () => {
        expect(utils.validatePhone('123')).toBe(false);
        expect(utils.validatePhone('abc-def-ghij')).toBe(false);
        expect(utils.validatePhone('')).toBe(false);
      });
    });

    describe('validateDate', () => {
      it('should validate correct date formats', () => {
        expect(utils.validateDate('2024-01-01')).toBe(true);
        expect(utils.validateDate('2024-12-31')).toBe(true);
      });

      it('should reject invalid date formats', () => {
        expect(utils.validateDate('invalid-date')).toBe(false);
        expect(utils.validateDate('2024-13-01')).toBe(false);
        expect(utils.validateDate('2024-01-32')).toBe(false);
      });
    });

    describe('validateTime', () => {
      it('should validate correct time formats', () => {
        expect(utils.validateTime('09:00')).toBe(true);
        expect(utils.validateTime('23:59')).toBe(true);
        expect(utils.validateTime('00:00')).toBe(true);
      });

      it('should reject invalid time formats', () => {
        expect(utils.validateTime('25:00')).toBe(false);
        expect(utils.validateTime('12:60')).toBe(false);
        expect(utils.validateTime('invalid-time')).toBe(false);
      });
    });

    describe('validateTextLength', () => {
      it('should validate text within length limits', () => {
        expect(utils.validateTextLength('Short text', 5, 20)).toBe(true);
        expect(utils.validateTextLength('Exactly ten chars', 5, 20)).toBe(true);
      });

      it('should reject text outside length limits', () => {
        expect(utils.validateTextLength('Too short', 20, 50)).toBe(false);
        expect(utils.validateTextLength('This text is way too long and exceeds the maximum allowed length', 5, 20)).toBe(false);
      });
    });
  });

  describe('HTTP Response Utils', () => {
    let mockRes;

    beforeEach(() => {
      mockRes = {
        status: jest.fn().mockReturnThis(),
        json: jest.fn().mockReturnThis()
      };
    });

    describe('sendSuccess', () => {
      it('should send success response with default values', () => {
        utils.sendSuccess(mockRes, 'Operation successful');

        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.json).toHaveBeenCalledWith({
          success: true,
          message: 'Operation successful',
          data: null
        });
      });

      it('should send success response with custom data and status', () => {
        const data = { id: 1, name: 'test' };
        utils.sendSuccess(mockRes, 'Created successfully', data, 201);

        expect(mockRes.status).toHaveBeenCalledWith(201);
        expect(mockRes.json).toHaveBeenCalledWith({
          success: true,
          message: 'Created successfully',
          data: data
        });
      });
    });

    describe('sendError', () => {
      it('should send error response with default values', () => {
        utils.sendError(mockRes, 'Something went wrong');

        expect(mockRes.status).toHaveBeenCalledWith(500);
        expect(mockRes.json).toHaveBeenCalledWith({
          success: false,
          message: 'Something went wrong',
          error: null
        });
      });

      it('should send error response with custom status and error details', () => {
        const error = { code: 'VALIDATION_ERROR', details: 'Invalid input' };
        utils.sendError(mockRes, 'Validation failed', 400, error);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({
          success: false,
          message: 'Validation failed',
          error: error
        });
      });
    });

    describe('sendValidationError', () => {
      it('should send validation error response', () => {
        const errors = ['Field is required', 'Invalid format'];
        utils.sendValidationError(mockRes, errors);

        expect(mockRes.status).toHaveBeenCalledWith(400);
        expect(mockRes.json).toHaveBeenCalledWith({
          success: false,
          message: 'Error de validación',
          errors: errors
        });
      });
    });
  });

  describe('JWT Utils', () => {
    describe('generateToken', () => {
      it('should generate JWT token successfully', () => {
        const payload = { userId: 1, role: 'admin' };
        const secret = 'test-secret';
        const expiresIn = '1h';

        jwt.sign.mockReturnValue('generated-token');

        const result = utils.generateToken(payload, secret, expiresIn);

        expect(jwt.sign).toHaveBeenCalledWith(payload, secret, { expiresIn });
        expect(result).toBe('generated-token');
      });
    });

    describe('verifyToken', () => {
      it('should verify JWT token successfully', () => {
        const token = 'valid-token';
        const secret = 'test-secret';
        const decoded = { userId: 1, role: 'admin' };

        jwt.verify.mockReturnValue(decoded);

        const result = utils.verifyToken(token, secret);

        expect(jwt.verify).toHaveBeenCalledWith(token, secret);
        expect(result).toEqual(decoded);
      });

      it('should handle token verification errors', () => {
        const token = 'invalid-token';
        const secret = 'test-secret';

        jwt.verify.mockImplementation(() => {
          throw new Error('Invalid token');
        });

        expect(() => utils.verifyToken(token, secret)).toThrow('Invalid token');
      });
    });

    describe('generateRefreshToken', () => {
      it('should generate refresh token successfully', () => {
        const payload = { userId: 1 };
        const secret = 'refresh-secret';
        const expiresIn = '7d';

        jwt.sign.mockReturnValue('refresh-token');

        const result = utils.generateRefreshToken(payload, secret, expiresIn);

        expect(jwt.sign).toHaveBeenCalledWith(payload, secret, { expiresIn });
        expect(result).toBe('refresh-token');
      });
    });
  });

  describe('Password Utils', () => {
    describe('hashPassword', () => {
      it('should hash password successfully', async () => {
        const password = 'password123';
        const hashedPassword = 'hashed-password';

        bcrypt.hash.mockResolvedValue(hashedPassword);

        const result = await utils.hashPassword(password);

        expect(bcrypt.hash).toHaveBeenCalledWith(password, 10);
        expect(result).toBe(hashedPassword);
      });
    });

    describe('verifyPassword', () => {
      it('should verify password successfully', async () => {
        const password = 'password123';
        const hashedPassword = 'hashed-password';

        bcrypt.compare.mockResolvedValue(true);

        const result = await utils.verifyPassword(password, hashedPassword);

        expect(bcrypt.compare).toHaveBeenCalledWith(password, hashedPassword);
        expect(result).toBe(true);
      });

      it('should return false for invalid password', async () => {
        const password = 'wrongpassword';
        const hashedPassword = 'hashed-password';

        bcrypt.compare.mockResolvedValue(false);

        const result = await utils.verifyPassword(password, hashedPassword);

        expect(result).toBe(false);
      });
    });

    describe('generateRandomPassword', () => {
      it('should generate random password with default length', () => {
        crypto.randomBytes.mockReturnValue(Buffer.from('randombytes123'));

        const result = utils.generateRandomPassword();

        expect(crypto.randomBytes).toHaveBeenCalledWith(8);
        expect(typeof result).toBe('string');
        expect(result.length).toBeGreaterThan(0);
      });

      it('should generate random password with custom length', () => {
        crypto.randomBytes.mockReturnValue(Buffer.from('randombytes123'));

        const result = utils.generateRandomPassword(16);

        expect(crypto.randomBytes).toHaveBeenCalledWith(16);
        expect(typeof result).toBe('string');
      });
    });
  });

  describe('Date Utils', () => {
    describe('formatDate', () => {
      it('should format date correctly', () => {
        const date = new Date('2024-01-15T10:30:00Z');
        const result = utils.formatDate(date);

        expect(result).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
      });

      it('should format date with custom format', () => {
        const date = new Date('2024-01-15T10:30:00Z');
        const result = utils.formatDate(date, 'YYYY-MM-DD');

        expect(result).toBe('2024-01-15');
      });
    });

    describe('isValidDate', () => {
      it('should validate valid dates', () => {
        expect(utils.isValidDate(new Date())).toBe(true);
        expect(utils.isValidDate('2024-01-01')).toBe(true);
      });

      it('should reject invalid dates', () => {
        expect(utils.isValidDate('invalid-date')).toBe(false);
        expect(utils.isValidDate('2024-13-01')).toBe(false);
      });
    });

    describe('addDays', () => {
      it('should add days to date correctly', () => {
        const date = new Date('2024-01-01');
        const result = utils.addDays(date, 5);

        expect(result.getDate()).toBe(6);
        expect(result.getMonth()).toBe(0); // January
        expect(result.getFullYear()).toBe(2024);
      });

      it('should handle negative days', () => {
        const date = new Date('2024-01-10');
        const result = utils.addDays(date, -3);

        expect(result.getDate()).toBe(7);
        expect(result.getMonth()).toBe(0); // January
        expect(result.getFullYear()).toBe(2024);
      });
    });
  });

  describe('String Utils', () => {
    describe('capitalizeFirst', () => {
      it('should capitalize first letter', () => {
        expect(utils.capitalizeFirst('hello')).toBe('Hello');
        expect(utils.capitalizeFirst('world')).toBe('World');
      });

      it('should handle empty string', () => {
        expect(utils.capitalizeFirst('')).toBe('');
      });

      it('should handle single character', () => {
        expect(utils.capitalizeFirst('a')).toBe('A');
      });
    });

    describe('slugify', () => {
      it('should create slug from text', () => {
        expect(utils.slugify('Hello World')).toBe('hello-world');
        expect(utils.slugify('Special Characters!@#')).toBe('special-characters');
        expect(utils.slugify('Multiple   Spaces')).toBe('multiple-spaces');
      });

      it('should handle empty string', () => {
        expect(utils.slugify('')).toBe('');
      });
    });

    describe('truncateText', () => {
      it('should truncate text to specified length', () => {
        expect(utils.truncateText('This is a long text', 10)).toBe('This is a...');
        expect(utils.truncateText('Short', 10)).toBe('Short');
      });

      it('should use custom suffix', () => {
        expect(utils.truncateText('Long text here', 8, '***')).toBe('Long te***');
      });
    });
  });

  describe('Array Utils', () => {
    describe('removeDuplicates', () => {
      it('should remove duplicate values', () => {
        expect(utils.removeDuplicates([1, 2, 2, 3, 3, 4])).toEqual([1, 2, 3, 4]);
        expect(utils.removeDuplicates(['a', 'b', 'a', 'c'])).toEqual(['a', 'b', 'c']);
      });

      it('should handle empty array', () => {
        expect(utils.removeDuplicates([])).toEqual([]);
      });
    });

    describe('chunkArray', () => {
      it('should chunk array into smaller arrays', () => {
        const array = [1, 2, 3, 4, 5, 6];
        expect(utils.chunkArray(array, 2)).toEqual([[1, 2], [3, 4], [5, 6]]);
        expect(utils.chunkArray(array, 3)).toEqual([[1, 2, 3], [4, 5, 6]]);
      });

      it('should handle chunk size larger than array', () => {
        const array = [1, 2, 3];
        expect(utils.chunkArray(array, 5)).toEqual([[1, 2, 3]]);
      });
    });
  });

  describe('Object Utils', () => {
    describe('deepClone', () => {
      it('should create deep clone of object', () => {
        const original = { a: 1, b: { c: 2, d: [3, 4] } };
        const cloned = utils.deepClone(original);

        expect(cloned).toEqual(original);
        expect(cloned).not.toBe(original);
        expect(cloned.b).not.toBe(original.b);
        expect(cloned.b.d).not.toBe(original.b.d);
      });

      it('should handle primitive values', () => {
        expect(utils.deepClone(42)).toBe(42);
        expect(utils.deepClone('string')).toBe('string');
        expect(utils.deepClone(null)).toBe(null);
      });
    });

    describe('pick', () => {
      it('should pick specified properties from object', () => {
        const obj = { a: 1, b: 2, c: 3, d: 4 };
        const result = utils.pick(obj, ['a', 'c']);

        expect(result).toEqual({ a: 1, c: 3 });
      });

      it('should handle non-existent properties', () => {
        const obj = { a: 1, b: 2 };
        const result = utils.pick(obj, ['a', 'c']);

        expect(result).toEqual({ a: 1, c: undefined });
      });
    });

    describe('omit', () => {
      it('should omit specified properties from object', () => {
        const obj = { a: 1, b: 2, c: 3, d: 4 };
        const result = utils.omit(obj, ['b', 'd']);

        expect(result).toEqual({ a: 1, c: 3 });
      });
    });
  });
});
