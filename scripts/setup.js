/**
 * Setup script to initialize the system
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 Setting up Distributed Banking System...\n');

// Check Node version
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.split('.')[0].substring(1));

console.log(`📌 Node.js version: ${nodeVersion}`);

if (majorVersion < 14) {
  console.error('❌ Node.js version 14 or higher is required');
  process.exit(1);
}

console.log('✅ Node.js version is compatible\n');

// Install backend dependencies
console.log('📦 Installing backend dependencies...');
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log('✅ Backend dependencies installed\n');
} catch (error) {
  console.error('❌ Failed to install backend dependencies');
  process.exit(1);
}

// Install frontend dependencies
console.log('📦 Installing frontend dependencies...');
try {
  process.chdir('frontend');
  execSync('npm install', { stdio: 'inherit' });
  process.chdir('..');
  console.log('✅ Frontend dependencies installed\n');
} catch (error) {
  console.error('❌ Failed to install frontend dependencies');
  process.exit(1);
}

// Create necessary directories
const dirs = [
  'backend/logs',
  'backend/data'
];

console.log('📁 Creating directories...');
dirs.forEach(dir => {
  const dirPath = path.join(__dirname, '..', dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`   Created: ${dir}`);
  }
});
console.log('✅ Directories created\n');

// Create environment file if it doesn't exist
const envPath = path.join(__dirname, '..', '.env');
if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env file...');
  const envContent = `# Server Configuration
PORT=5000
RPC_PORT=5001

# System Configuration
MAX_THREADS=50
LOCK_TIMEOUT=5000
REPLICATION_FACTOR=3

# Node Configuration
NODE_ENV=development
`;
  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env file created\n');
}

console.log('🎉 Setup complete!\n');
console.log('To start the application:');
console.log('  1. Backend:  npm start');
console.log('  2. Frontend: cd frontend && npm start');
console.log('\nOr use: npm run dev (to start both)\n');



