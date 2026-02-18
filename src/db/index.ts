import sequelize from './sequelize';
import Constituency from './Constituency';
import PartyResult from './PartyResult';

// Define associations
Constituency.hasMany(PartyResult, {
  foreignKey: 'constituencyId',
  as: 'partyResults',
  onDelete: 'CASCADE',
});

PartyResult.belongsTo(Constituency, {
  foreignKey: 'constituencyId',
  as: 'constituency',
});

// Initialize database - sync models and create tables
export const initializeDatabase = async () => {
  try {
    // Test connection
    await sequelize.authenticate();
    console.log('Connected to PostgreSQL database via Sequelize');

    // Sync all models (creates tables if they don't exist)
    await sequelize.sync({ alter: false });
    console.log('Database schema synchronized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

// Close database connection
export const closeDatabase = async () => {
  await sequelize.close();
  console.log('Database connection closed');
};

export { sequelize, Constituency, PartyResult };
export default sequelize;
