import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeDatabase, sequelize } from './db';
import apiRoutes from './routes';
import {
  requestTimeout,
  globalErrorHandler,
  memoryMonitor,
} from './middlewares/errorHandler';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Trust proxy if behind a load balancer
if (isProduction) {
  app.set('trust proxy', 1);
}

// Middleware
app.use(cors());

// Request body size limits - prevent memory overload from large payloads
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request timeout - prevent hanging requests (2 minutes for file uploads)
app.use(requestTimeout(120000));

// Memory monitoring (warn at 500MB in production, 200MB in development)
app.use(memoryMonitor(isProduction ? 500 : 200));

// API Routes
app.use('/api', apiRoutes);

// Health check endpoint with system info
app.get('/api/health', (req: Request, res: Response) => {
  const memUsage = process.memoryUsage();
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: {
      heapUsed: `${(memUsage.heapUsed / 1024 / 1024).toFixed(2)}MB`,
      heapTotal: `${(memUsage.heapTotal / 1024 / 1024).toFixed(2)}MB`,
      rss: `${(memUsage.rss / 1024 / 1024).toFixed(2)}MB`,
    },
  });
});

// Test database connection endpoint
app.get('/api/db-test', async (req: Request, res: Response) => {
  try {
    const [result] = await sequelize.query('SELECT NOW() as current_time');
    const pool = (sequelize.connectionManager as any).pool;
    
    res.json({
      status: 'connected',
      databaseTime: (result as any)[0].current_time,
      pool: {
        size: pool?.size || 0,
        available: pool?.available || 0,
        pending: pool?.pending || 0,
      },
    });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to connect to database',
    });
  }
});

// Global error handler - must be last
app.use(globalErrorHandler);

// Graceful shutdown handler
const gracefulShutdown = async (signal: string) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`);
  
  try {
    // Close database connections
    await sequelize.close();
    console.log('Database connections closed.');
    process.exit(0);
  } catch (error) {
    console.error('Error during shutdown:', error);
    process.exit(1);
  }
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Initialize database and start server
const startServer = async () => {
  try {
    await initializeDatabase();
    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

