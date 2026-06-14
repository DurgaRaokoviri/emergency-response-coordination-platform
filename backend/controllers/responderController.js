import { User, EmergencyRequest, ResponderAssignment } from '../models/index.js';

const SAFE_USER_ATTRS = ['id', 'name', 'email', 'phone', 'specialization', 'role', 'is_available'];


export const getResponders = async (req, res, next) => {
  try {
    const responders = await User.findAll({
      where: { role: 'responder' },
      attributes: { exclude: ['password'] },
      order: [['name', 'ASC']],
    });
    res.status(200).json({ success: true, count: responders.length, data: responders });
  } catch (error) {
    next(error);
  }
};


export const assignResponder = async (req, res, next) => {
  try {
    const { emergency_id, responder_id, notes } = req.body;

    if (!emergency_id || !responder_id) {
      return res.status(400).json({ success: false, message: 'emergency_id and responder_id are required' });
    }

    const emergency = await EmergencyRequest.findByPk(emergency_id);
    if (!emergency) {
      return res.status(404).json({ success: false, message: 'Emergency not found' });
    }

    const responder = await User.findOne({ where: { id: responder_id, role: 'responder' } });
    if (!responder) {
      return res.status(404).json({ success: false, message: 'Responder not found' });
    }

    const [assignment, created] = await ResponderAssignment.findOrCreate({
      where: { emergency_id, responder_id },
      defaults: { notes: notes || null, assigned_at: new Date() },
    });

    
    if (emergency.status === 'pending') {
      emergency.status = 'assigned';
      await emergency.save();
    }

    
    const updatedEmergency = await EmergencyRequest.findByPk(emergency_id, {
      include: [
        { model: User, as: 'reporter', attributes: SAFE_USER_ATTRS },
        { model: User, as: 'assignedResponders', attributes: SAFE_USER_ATTRS, through: { attributes: [] } },
      ],
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('responder_assigned', {
        emergency_id,
        responder_id,
        emergency: updatedEmergency,
      });
      io.emit('emergency_status_updated', {
        id: emergency.id,
        status: emergency.status,
        emergency: updatedEmergency,
      });
    }

    res.status(created ? 201 : 200).json({
      success: true,
      message: created ? 'Responder assigned successfully' : 'Responder already assigned to this emergency',
      data: updatedEmergency,
    });
  } catch (error) {
    next(error);
  }
};


export const getMyEmergencies = async (req, res, next) => {
  try {
    const assignments = await ResponderAssignment.findAll({
      where: { responder_id: req.user.id },
      attributes: ['emergency_id'],
    });

    if (assignments.length === 0) {
      return res.status(200).json({ success: true, count: 0, data: [] });
    }

    const assignedIds = assignments.map((a) => a.emergency_id);

    const emergencies = await EmergencyRequest.findAll({
      where: { id: assignedIds },
      include: [
        { model: User, as: 'reporter', attributes: SAFE_USER_ATTRS },
        {
          model: User,
          as: 'assignedResponders',
          attributes: SAFE_USER_ATTRS,
          through: { attributes: ['assigned_at', 'notes'] },
        },
      ],
      order: [['created_at', 'DESC']],
    });

    res.status(200).json({ success: true, count: emergencies.length, data: emergencies });
  } catch (error) {
    next(error);
  }
};


export const updateAvailability = async (req, res, next) => {
  try {
    const { is_available } = req.body;

    if (is_available === undefined) {
      return res.status(400).json({ success: false, message: 'is_available is required' });
    }

    await User.update({ is_available }, { where: { id: req.user.id } });

    const io = req.app.get('io');
    if (io) io.emit('responder_availability_updated', { responder_id: req.user.id, is_available });

    res.status(200).json({ success: true, message: `Availability updated to ${is_available}` });
  } catch (error) {
    next(error);
  }
};
