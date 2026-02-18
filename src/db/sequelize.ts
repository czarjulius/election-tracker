import { Sequelize, Options } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

const isProduction = process.env.NODE_ENV === 'production';

/**
 * Sequelize connection configuration optimized for handling large data
 * 
 * Pool settings:
 * - max: Maximum number of connections (increased for concurrent operations)
 * - min: Minimum connections to keep open
 * - acquire: Max time (ms) to acquire a connection before throwing error
 * - idle: Max time (ms) a connection can be idle before being released
 * - evict: How often to check for idle connections
 */
const sequelizeOptions: Options = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'elections',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  dialect: 'postgres',
  logging: isProduction ? false : console.log,
  
  // Connection pool configuration
  pool: {
    max: isProduction ? 20 : 10,  // More connections in production
    min: isProduction ? 5 : 2,    // Keep some connections ready
    acquire: 60000,               // 60 seconds to acquire connection
    idle: 30000,                  // Release idle connections after 30s
    evict: 1000,                  // Check for idle connections every second
  },
  
  // Query execution settings
  dialectOptions: {
    // Statement timeout - prevent long-running queries from blocking
    statement_timeout: 30000, // 30 seconds
    // Idle transaction timeout
    idle_in_transaction_session_timeout: 60000, // 60 seconds
  },
  
  // Retry logic for transient errors
  retry: {
    max: 3,
    match: [
      /ConnectionError/,
      /SequelizeConnectionError/,
      /SequelizeConnectionRefusedError/,
      /SequelizeHostNotFoundError/,
      /SequelizeHostNotReachableError/,
      /SequelizeInvalidConnectionError/,
      /SequelizeConnectionTimedOutError/,
      /TimeoutError/,
    ],
  },
  
  // Benchmark queries in development
  benchmark: !isProduction,
};

const sequelize = new Sequelize(sequelizeOptions);

export default sequelize;
