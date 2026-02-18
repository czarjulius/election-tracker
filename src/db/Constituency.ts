import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from './sequelize';

interface ConstituencyAttributes {
  id: number;
  name: string;
  createdAt?: Date;
  updatedAt?: Date;
}

interface ConstituencyCreationAttributes extends Optional<ConstituencyAttributes, 'id'> {}

class Constituency extends Model<ConstituencyAttributes, ConstituencyCreationAttributes>
  implements ConstituencyAttributes {
  public id!: number;
  public name!: string;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Association methods (will be populated by associations)
  public readonly partyResults?: import('./PartyResult').default[];
}

Constituency.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
  },
  {
    sequelize,
    tableName: 'constituencies',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        unique: true,
        fields: ['name'],
      },
    ],
  }
);

export default Constituency;
