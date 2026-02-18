import sequelize from './sequelize';
import Constituency from './Constituency';
import PartyResult from './PartyResult';

Constituency.hasMany(PartyResult, {
  foreignKey: 'constituencyId',
  as: 'partyResults',
  onDelete: 'CASCADE',
});

PartyResult.belongsTo(Constituency, {
  foreignKey: 'constituencyId',
  as: 'constituency',
});

export const initializeDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('Connected to PostgreSQL database via Sequelize');

    await sequelize.sync({ alter: false });
    console.log('Database schema synchronized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

export const closeDatabase = async () => {
  await sequelize.close();
  console.log('Database connection closed');
};

export { sequelize, Constituency, PartyResult };
export default sequelize;
