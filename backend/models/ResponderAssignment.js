import { DataTypes } from 'sequelize';
import sequelize from '../config/db.js';

const ResponderAssignment = sequelize.define(
  'ResponderAssignment',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    emergency_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'emergency_requests',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    responder_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users',
        key: 'id',
      },
      onDelete: 'CASCADE',
    },
    assigned_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'responder_assignments',
    indexes: [
      {
        unique: true,
        fields: ['emergency_id', 'responder_id'],
      },
    ],
  }
);

export default ResponderAssignment;
