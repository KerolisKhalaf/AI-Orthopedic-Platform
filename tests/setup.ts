import { config } from 'dotenv';
import { connectDatabase, disconnectDatabase } from '@/config/database';
import { connectRedis, disconnectRedis } from '@/config/redis';

// Load test environment variables
config({ path: '.env.test' });

// Global test setup
beforeAll(async () => {
  // Connect to test database
  await connectDatabase();
  await connectRedis();
});

// Global test teardown
afterAll(async () => {
  // Disconnect from databases
  await disconnectDatabase();
  await disconnectRedis();
});

// Clean up after each test
afterEach(async () => {
  // Clear any test data if needed
});
