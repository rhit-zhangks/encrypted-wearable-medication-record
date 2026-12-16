module.exports = {
    setupFiles: ['dotenv/config'],
    setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
    collectCoverage: true,
    collectCoverageFrom: [
    'adapters/**/*.js',
    'utils/**/*.js',
    'server.js'
    ],
    coverageDirectory: 'coverage',
    coverageReporters: ['text', 'html', 'lcov']
};