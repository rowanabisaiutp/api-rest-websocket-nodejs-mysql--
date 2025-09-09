# 🧪 Guía de Testing - API de Citas Médicas

Esta guía explica cómo configurar y ejecutar tests unitarios en el proyecto.

## 📋 Tabla de Contenidos

- [Configuración](#configuración)
- [Estructura de Tests](#estructura-de-tests)
- [Ejecutar Tests](#ejecutar-tests)
- [Escribir Tests](#escribir-tests)
- [Mocks y Stubs](#mocks-y-stubs)
- [Coverage](#coverage)
- [Mejores Prácticas](#mejores-prácticas)
- [Troubleshooting](#troubleshooting)

## ⚙️ Configuración

### Dependencias

El proyecto ya tiene Jest configurado como dependencia de desarrollo:

```json
{
  "devDependencies": {
    "jest": "^29.7.0"
  }
}
```

### Archivo de Configuración

Jest está configurado en `jest.config.js` con las siguientes opciones:

- **Test Directory**: `test/`
- **Coverage**: Habilitado con reportes HTML, LCOV y texto
- **Environment**: Node.js
- **Timeout**: 10 segundos por test
- **Mocks**: Limpieza automática entre tests

### Setup de Tests

El archivo `test/setup.js` configura el entorno de testing:

- Variables de entorno para tests
- Mocks globales para base de datos, nodemailer y socket.io
- Configuración de console para tests
- Limpieza automática de mocks

## 📁 Estructura de Tests

```
test/
├── setup.js                 # Configuración global de tests
├── models/                  # Tests de modelos
│   ├── User.test.js
│   ├── Doctor.test.js
│   └── ...
├── controllers/             # Tests de controladores
│   ├── authController.test.js
│   └── ...
├── middleware/              # Tests de middleware
│   ├── auth.test.js
│   └── ...
├── utils/                   # Tests de utilidades
│   └── utils.test.js
└── integration/             # Tests de integración
    └── ...
```

## 🚀 Ejecutar Tests

### Comandos Básicos

```bash
# Ejecutar todos los tests
npm test

# Ejecutar tests con coverage
npm test -- --coverage

# Ejecutar tests en modo watch
npm test -- --watch

# Ejecutar tests específicos
npm test -- --testNamePattern="User"
```

### Script Interactivo

Usar el script personalizado para opciones avanzadas:

```bash
# Menú interactivo
node scripts/run-tests.js

# Comando directo
node scripts/run-tests.js "npx jest --coverage"
```

### Opciones del Script

1. **Ejecutar todos los tests**
2. **Tests con coverage**
3. **Tests en modo watch**
4. **Tests específicos por patrón**
5. **Tests de un modelo específico**
6. **Tests de middleware**
7. **Tests de controladores**
8. **Tests de utilidades**
9. **Limpiar coverage**
0. **Salir**

## ✍️ Escribir Tests

### Estructura Básica

```javascript
const User = require('../../src/models/User');

describe('User Model', () => {
  beforeEach(() => {
    // Setup antes de cada test
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('should create a new user successfully', async () => {
      // Arrange
      const userData = { username: 'test', email: 'test@example.com' };
      
      // Act
      const result = await User.create(userData);
      
      // Assert
      expect(result).toBeDefined();
      expect(result).toHaveProperty('id');
    });

    it('should handle validation errors', async () => {
      // Test de casos de error
    });
  });
});
```

### Patrones de Test

#### 1. **Arrange-Act-Assert (AAA)**

```javascript
it('should validate email format', () => {
  // Arrange
  const validEmails = ['test@example.com', 'user.name@domain.co.uk'];
  const invalidEmails = ['invalid-email', 'test@', '@example.com'];
  
  // Act & Assert
  validEmails.forEach(email => {
    expect(utils.validateEmail(email)).toBe(true);
  });
  
  invalidEmails.forEach(email => {
    expect(utils.validateEmail(email)).toBe(false);
  });
});
```

#### 2. **Test de Casos Edge**

```javascript
it('should handle empty input gracefully', () => {
  expect(utils.capitalizeFirst('')).toBe('');
  expect(utils.capitalizeFirst(null)).toBe('');
  expect(utils.capitalizeFirst(undefined)).toBe('');
});
```

#### 3. **Test de Errores**

```javascript
it('should throw error for invalid input', () => {
  expect(() => {
    utils.validateRequiredFields(null, ['name']);
  }).toThrow('Data object is required');
});
```

### Testing de Middleware

```javascript
describe('authenticateToken', () => {
  let mockReq, mockRes, mockNext;

  beforeEach(() => {
    mockReq = {
      headers: {},
      cookies: {},
      user: null
    };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
    mockNext = jest.fn();
  });

  it('should authenticate valid token', async () => {
    mockReq.headers.authorization = 'Bearer valid-token';
    
    await authenticateToken(mockReq, mockRes, mockNext);
    
    expect(mockNext).toHaveBeenCalled();
    expect(mockReq.user).toBeDefined();
  });
});
```

### Testing de Controladores

```javascript
describe('AuthController', () => {
  let mockReq, mockRes;

  beforeEach(() => {
    mockReq = { body: {}, user: null };
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };
  });

  it('should login successfully', async () => {
    mockReq.body = { email: 'test@example.com', password: 'password123' };
    
    await AuthController.login(mockReq, mockRes);
    
    expect(mockRes.status).toHaveBeenCalledWith(200);
    expect(mockRes.json).toHaveBeenCalledWith(
      expect.objectContaining({ success: true })
    );
  });
});
```

## 🎭 Mocks y Stubs

### Mock de Módulos

```javascript
// Mock de bcrypt
jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn()
}));

const bcrypt = require('bcryptjs');

// En el test
bcrypt.hash.mockResolvedValue('hashed-password');
```

### Mock de Funciones

```javascript
// Mock de función
const mockQuery = jest.fn().mockResolvedValue([{ id: 1 }]);

// Mock de objeto
const mockDb = { query: mockQuery };
```

### Mock de Respuestas HTTP

```javascript
const mockRes = {
  status: jest.fn().mockReturnThis(),
  json: jest.fn().mockReturnThis(),
  cookie: jest.fn().mockReturnThis(),
  clearCookie: jest.fn().mockReturnThis()
};
```

### Limpieza de Mocks

```javascript
beforeEach(() => {
  jest.clearAllMocks();
});

afterEach(() => {
  jest.resetAllMocks();
});
```

## 📊 Coverage

### Configuración

Jest genera reportes de coverage en:

- **HTML**: `coverage/index.html` (navegador)
- **LCOV**: `coverage/lcov.info` (CI/CD)
- **Texto**: Consola

### Excluir Archivos

```javascript
// jest.config.js
collectCoverageFrom: [
  'src/**/*.js',
  '!src/app.js',           // Excluir app principal
  '!src/config/**',         // Excluir configuración
  '!src/public/**'          // Excluir archivos públicos
]
```

### Verificar Coverage

```bash
# Ejecutar con coverage
npm test -- --coverage

# Ver reporte HTML
open coverage/index.html
```

## 🏆 Mejores Prácticas

### 1. **Nombres Descriptivos**

```javascript
// ❌ Mal
it('should work', () => {});

// ✅ Bien
it('should create user with valid data and return user ID', () => {});
```

### 2. **Tests Independientes**

```javascript
// ❌ Mal - Tests dependientes
it('should create user', () => {
  const user = User.create(data);
  expect(user.id).toBe(1);
});

it('should find user by ID', () => {
  const user = User.findById(1); // Depende del test anterior
  expect(user).toBeDefined();
});

// ✅ Bien - Tests independientes
it('should create user', () => {
  const user = User.create(data);
  expect(user.id).toBeDefined();
});

it('should find user by ID', () => {
  const testUser = User.create(testData);
  const foundUser = User.findById(testUser.id);
  expect(foundUser).toEqual(testUser);
});
```

### 3. **Setup y Teardown**

```javascript
describe('User Model', () => {
  let testData;

  beforeAll(() => {
    // Setup una vez para todos los tests
    testData = { username: 'test', email: 'test@example.com' };
  });

  beforeEach(() => {
    // Setup antes de cada test
    jest.clearAllMocks();
  });

  afterEach(() => {
    // Limpieza después de cada test
  });

  afterAll(() => {
    // Limpieza final
  });
});
```

### 4. **Test de Casos de Error**

```javascript
it('should handle database connection errors', async () => {
  // Simular error de base de datos
  User.create.mockRejectedValue(new Error('Connection failed'));
  
  await expect(User.create(userData))
    .rejects.toThrow('Connection failed');
});
```

### 5. **Validación de Llamadas**

```javascript
it('should call database with correct parameters', async () => {
  await User.create(userData);
  
  expect(mockQuery).toHaveBeenCalledWith(
    'INSERT INTO users (username, email) VALUES (?, ?)',
    ['testuser', 'test@example.com']
  );
});
```

## 🔧 Troubleshooting

### Problemas Comunes

#### 1. **Tests Fallan por Timeout**

```javascript
// Aumentar timeout en jest.config.js
testTimeout: 30000

// O en test específico
it('should complete long operation', async () => {
  // Test code
}, 30000);
```

#### 2. **Mocks No Funcionan**

```javascript
// Verificar que el mock esté en el lugar correcto
jest.mock('../../src/models/User');

// Limpiar mocks entre tests
beforeEach(() => {
  jest.clearAllMocks();
});
```

#### 3. **Variables de Entorno**

```javascript
// En test/setup.js
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
```

#### 4. **Async/Await**

```javascript
// ❌ Mal - No esperar async
it('should create user', () => {
  User.create(data).then(result => {
    expect(result).toBeDefined();
  });
});

// ✅ Bien - Usar async/await
it('should create user', async () => {
  const result = await User.create(data);
  expect(result).toBeDefined();
});
```

### Debugging

#### 1. **Modo Verbose**

```bash
npm test -- --verbose
```

#### 2. **Test Específico**

```bash
npm test -- --testNamePattern="should create user"
```

#### 3. **Console.log en Tests**

```javascript
it('should debug test', () => {
  console.log('Debug info:', someVariable);
  // Test code
});
```

## 📚 Recursos Adicionales

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)
- [Node.js Testing](https://nodejs.org/en/docs/guides/testing-and-debugging/)

## 🤝 Contribuir

Al escribir tests:

1. **Sigue la estructura existente**
2. **Usa nombres descriptivos**
3. **Cubre casos de éxito y error**
4. **Mantén tests independientes**
5. **Documenta casos complejos**

---

**¡Happy Testing! 🎉**
