import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
// Corrected import for schema: Use `import * as schema from './schema';`
import * as schema from './schema';

// Provide a default value for development/preview environments
const databaseUrl = process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/eventdb';

const sql = neon(databaseUrl);
export const db = drizzle(sql, { schema });

export type DrizzleSchema = typeof schema;