import { drizzle } from "drizzle-orm/postgres/neon-http";

export const db = drizzle(process.env.DATABASE_URL!); 
