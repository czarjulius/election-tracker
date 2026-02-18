import { Model, DataTypes, Optional } from 'sequelize';
import sequelize from './sequelize';

interface PartyResultAttributes {
  id: number;
  constituencyId: number;
  partyCode: string;
  votes: number;
  createdAt?: Date;
  updatedAt?: Date;
}

interface PartyResultCreationAttributes extends Optional<PartyResultAttributes, 'id'> {}

class PartyResult extends Model<PartyResultAttributes, PartyResultCreationAttributes>
  implements PartyResultAttributes {
  public id!: number;
  public constituencyId!: number;
  public partyCode!: string;
  public votes!: number;

  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;

  // Association (will be populated by associations)
  public readonly constituency?: import('./Constituency').default;
}

PartyResult.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    constituencyId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'constituency_id',
      references: {
        model: 'constituencies',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    partyCode: {
      type: DataTypes.STRING(50),
      allowNull: false,
      field: 'party_code',
    },
    votes: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
  },
  {
    sequelize,
    tableName: 'party_results',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    indexes: [
      {
        unique: true,
        fields: ['constituency_id', 'party_code'],
      },
      {
        fields: ['constituency_id'],
      },
      {
        fields: ['party_code'],
      },
    ],
  }
);

export default PartyResult;
