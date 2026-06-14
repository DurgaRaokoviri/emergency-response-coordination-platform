import User from './User.js';
import EmergencyRequest from './EmergencyRequest.js';
import ResponderAssignment from './ResponderAssignment.js';


User.hasMany(EmergencyRequest, {
  foreignKey: 'reported_by',
  as: 'reportedEmergencies',
  onDelete: 'CASCADE',
});
EmergencyRequest.belongsTo(User, {
  foreignKey: 'reported_by',
  as: 'reporter',
});


EmergencyRequest.belongsToMany(User, {
  through: ResponderAssignment,
  foreignKey: 'emergency_id',
  otherKey: 'responder_id',
  as: 'assignedResponders',
});
User.belongsToMany(EmergencyRequest, {
  through: ResponderAssignment,
  foreignKey: 'responder_id',
  otherKey: 'emergency_id',
  as: 'assignedEmergencies',
});


ResponderAssignment.belongsTo(EmergencyRequest, {
  foreignKey: 'emergency_id',
  as: 'emergency',
});
ResponderAssignment.belongsTo(User, {
  foreignKey: 'responder_id',
  as: 'responder',
});
EmergencyRequest.hasMany(ResponderAssignment, {
  foreignKey: 'emergency_id',
  as: 'assignments',
});
User.hasMany(ResponderAssignment, {
  foreignKey: 'responder_id',
  as: 'assignments',
});

export { User, EmergencyRequest, ResponderAssignment };
