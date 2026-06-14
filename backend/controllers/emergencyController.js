import { EmergencyRequest, User, ResponderAssignment } from '../models/index.js';
import { Op } from 'sequelize';

const SAFE_USER_ATTRS = ['id', 'name', 'email', 'phone', 'specialization', 'role', 'is_available'];


export const createEmergency = async (req, res, next) => {
  try {
    const { type, description, location, priority } = req.body;

    const emergency = await EmergencyRequest.create({
      type,
      description,
      location,
      priority: priority || 'medium',
      status: 'pending',
      reported_by: req.user.id,
    });

    const populated = await EmergencyRequest.findByPk(emergency.id, {
      include: [
        { model: User, as: 'reporter', attributes: SAFE_USER_ATTRS },
        {
          model: User,
          as: 'assignedResponders',
          attributes: SAFE_USER_ATTRS,
          through: { attributes: ['assigned_at', 'notes'] },
        },
      ],
    });

    const io = req.app.get('io');
    if (io) io.emit('new_emergency', populated);

    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};


export const getEmergencies = async (req, res, next) => {
  try {
    const { status, priority, type, page = 1, limit = 50 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    
    if (req.user.role === 'citizen') {
      const where = { reported_by: req.user.id }; // strict filter by user id
      if (status) where.status = status;
      if (priority) where.priority = priority;
      if (type) where.type = type;

      const { count, rows } = await EmergencyRequest.findAndCountAll({
        where,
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
        limit: parseInt(limit),
        offset,
        distinct: true,
      });

      return res.status(200).json({ success: true, count: rows.length, total: count, data: rows });
    }

    
    if (req.user.role === 'admin') {
      const where = {};
      if (status) where.status = status;
      if (priority) where.priority = priority;
      if (type) where.type = type;

      const { count, rows } = await EmergencyRequest.findAndCountAll({
        where,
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
        limit: parseInt(limit),
        offset,
        distinct: true,
      });

      return res.status(200).json({ success: true, count: rows.length, total: count, data: rows });
    }

    
    if (req.user.role === 'responder') {
      
      const assignments = await ResponderAssignment.findAll({
        where: { responder_id: req.user.id },
        attributes: ['emergency_id'],
      });
      const assignedIds = assignments.map((a) => a.emergency_id);

      
      const where = {};
      if (type) where.type = type;
      if (priority) where.priority = priority;

      if (status) {
        
        if (assignedIds.length > 0) {
          where[Op.or] = [
            { status },
            { id: { [Op.in]: assignedIds } },
          ];
        } else {
          where.status = status;
        }
      } else {
        
        if (assignedIds.length > 0) {
          where[Op.or] = [
            { status: 'pending' },
            { id: { [Op.in]: assignedIds } },
          ];
        } else {
          
          where.status = 'pending';
        }
      }

      const { count, rows } = await EmergencyRequest.findAndCountAll({
        where,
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
        limit: parseInt(limit),
        offset,
        distinct: true,
      });

      return res.status(200).json({ success: true, count: rows.length, total: count, data: rows });
    }

    return res.status(200).json({ success: true, count: 0, data: [] });
  } catch (error) {
    next(error);
  }
};


export const getEmergency = async (req, res, next) => {
  try {
    const emergency = await EmergencyRequest.findByPk(req.params.id, {
      include: [
        { model: User, as: 'reporter', attributes: SAFE_USER_ATTRS },
        {
          model: User,
          as: 'assignedResponders',
          attributes: SAFE_USER_ATTRS,
          through: { attributes: ['assigned_at', 'notes'] },
        },
      ],
    });

    if (!emergency) {
      return res.status(404).json({ success: false, message: 'Emergency not found' });
    }

    
    if (req.user.role === 'citizen' && emergency.reported_by !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to view this emergency' });
    }

    res.status(200).json({ success: true, data: emergency });
  } catch (error) {
    next(error);
  }
};

export const updateEmergency = async (req, res, next) => {
  try {
    const emergency = await EmergencyRequest.findByPk(req.params.id);

    if (!emergency) {
      return res.status(404).json({ success: false, message: 'Emergency not found' });
    }

    if (req.user.role !== 'admin' && emergency.reported_by !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to update this emergency' });
    }

    const { type, description, location, priority } = req.body;
    if (type) emergency.type = type;
    if (description) emergency.description = description;
    if (location) emergency.location = location;
    if (priority) emergency.priority = priority;

    await emergency.save();

    const updated = await EmergencyRequest.findByPk(emergency.id, {
      include: [
        { model: User, as: 'reporter', attributes: SAFE_USER_ATTRS },
        {
          model: User,
          as: 'assignedResponders',
          attributes: SAFE_USER_ATTRS,
          through: { attributes: ['assigned_at', 'notes'] },
        },
      ],
    });

    const io = req.app.get('io');
    if (io) io.emit('emergency_updated', updated);

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};


export const updateEmergencyStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const emergency = await EmergencyRequest.findByPk(req.params.id);

    if (!emergency) {
      return res.status(404).json({ success: false, message: 'Emergency not found' });
    }

    if (req.user.role === 'responder') {
      const assignment = await ResponderAssignment.findOne({
        where: { emergency_id: req.params.id, responder_id: req.user.id },
      });
      if (!assignment) {
        
        await ResponderAssignment.create({
          emergency_id: emergency.id,
          responder_id: req.user.id,
          assigned_at: new Date(),
          notes: 'Self-assigned',
        });
      }
    } else if (req.user.role === 'citizen') {
      return res.status(403).json({ success: false, message: 'Citizens cannot update emergency status' });
    }

    emergency.status = status;
    if (status === 'resolved') emergency.resolved_at = new Date();
    await emergency.save();

    const updated = await EmergencyRequest.findByPk(emergency.id, {
      include: [
        { model: User, as: 'reporter', attributes: SAFE_USER_ATTRS },
        {
          model: User,
          as: 'assignedResponders',
          attributes: SAFE_USER_ATTRS,
          through: { attributes: [] },
        },
      ],
    });

    const io = req.app.get('io');
    if (io) io.emit('emergency_status_updated', { id: emergency.id, status, emergency: updated });

    res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};


export const deleteEmergency = async (req, res, next) => {
  try {
    const emergency = await EmergencyRequest.findByPk(req.params.id);

    if (!emergency) {
      return res.status(404).json({ success: false, message: 'Emergency not found' });
    }

    if (req.user.role !== 'admin' && emergency.reported_by !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this emergency' });
    }

    await emergency.destroy();

    const io = req.app.get('io');
    if (io) io.emit('emergency_deleted', { id: parseInt(req.params.id) });

    res.status(200).json({ success: true, message: 'Emergency deleted successfully' });
  } catch (error) {
    next(error);
  }
};
