import { config } from 'dotenv';
import { initializeDatabase, closeDatabase } from '../lib/db';

config({ path: '.env.local' });

async function main() {
  console.log('Initializing database...');

  try {
    await initializeDatabase();
    console.log('✓ Database initialized successfully');
  } catch (error) {
    console.error('✗ Failed to initialize database:', error);
    process.exit(1);
  } finally {
    await closeDatabase();
  }
}

main();
