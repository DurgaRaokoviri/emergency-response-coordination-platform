import { User, EmergencyRequest, ResponderAssignment } from '../models/index.js';
import sequelize from '../config/db.js';
import { Op } from 'sequelize';


export const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalEmergencies,
      pendingEmergencies,
      assignedEmergencies,
      resolvedEmergencies,
      totalUsers,
      totalResponders,
      totalCitizens,
    ] = await Promise.all([
      EmergencyRequest.count(),
      EmergencyRequest.count({ where: { status: 'pending' } }),
      EmergencyRequest.count({ where: { status: 'assigned' } }),
      EmergencyRequest.count({ where: { status: 'resolved' } }),
      User.count(),
      User.count({ where: { role: 'responder' } }),
      User.count({ where: { role: 'citizen' } }),
    ]);

    const typeBreakdown = await EmergencyRequest.findAll({
      attributes: [
        'type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['type'],
      raw: true,
    });

    const priorityBreakdown = await EmergencyRequest.findAll({
      attributes: [
        'priority',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: ['priority'],
      raw: true,
    });

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const recentEmergencies = await EmergencyRequest.findAll({
      where: { created_at: { [Op.gte]: sevenDaysAgo } },
      attributes: [
        [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      ],
      group: [sequelize.fn('DATE', sequelize.col('created_at'))],
      order: [[sequelize.fn('DATE', sequelize.col('created_at')), 'ASC']],
      raw: true,
    });

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalEmergencies,
          pendingEmergencies,
          assignedEmergencies,
          resolvedEmergencies,
          totalUsers,
          totalResponders,
          totalCitizens,
        },
        typeBreakdown,
        priorityBreakdown,
        recentEmergencies,
      },
    });
  } catch (error) {
    next(error);
  }
};


export const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [
        ['role', 'ASC'],
        ['name', 'ASC'],
      ],
    });

    res.status(200).json({ success: true, count: users.length, data: users });
  } catch (error) {
    next(error);
  }
};


export const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;

    if (!['citizen', 'responder', 'admin'].includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role' });
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.id === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot change your own role' });
    }

    user.role = role;
    await user.save();

    const { password, ...safeUser } = user.toJSON();
    res.status(200).json({ success: true, data: safeUser });
  } catch (error) {
    next(error);
  }
};


export const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (user.id === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account' });
    }

    await user.destroy();
    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};
