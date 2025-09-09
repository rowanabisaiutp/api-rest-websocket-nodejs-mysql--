module.exports = {
  // Directorio de tests
  testDirectory: 'test',
  
  // Archivos de test
  testMatch: [
    '**/test/**/*.test.js',
    '**/test/**/*.spec.js'
  ],
  
  // Archivos a ignorar
  testPathIgnorePatterns: [
    '/node_modules/',
    '/scripts/'
  ],
  
  // Cobertura de código
  collectCoverage: true,
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  collectCoverageFrom: [
    'src/**/*.js',
    '!src/app.js',
    '!src/config/**',
    '!src/public/**'
  ],
  
  // Setup de tests
  setupFilesAfterEnv: ['<rootDir>/test/setup.js'],
  
  // Variables de entorno para tests
  testEnvironment: 'node',
  
  // Timeout para tests
  testTimeout: 10000,
  
  // Verbose output
  verbose: true,
  
  // Clear mocks entre tests
  clearMocks: true,
  
  // Restaurar mocks entre tests
  restoreMocks: true
};
