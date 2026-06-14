import { body, validationResult } from 'express-validator';


export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }
  next();
};



export const registerValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ max: 100 }).withMessage('Name too long'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email'),
    
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['citizen', 'responder', 'admin']).withMessage('Invalid role'),
  body('phone')
    .optional()
    .isLength({ max: 20 }).withMessage('Phone number too long'),
];

export const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email'),
    
  body('password')
    .notEmpty().withMessage('Password is required'),
];



export const emergencyValidation = [
  body('type')
    .notEmpty().withMessage('Emergency type is required')
    .isIn(['fire', 'medical', 'police', 'disaster', 'other'])
    .withMessage('Type must be: fire, medical, police, disaster, or other'),
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ max: 1000 }).withMessage('Description too long (max 1000 chars)'),
  body('location')
    .trim()
    .notEmpty().withMessage('Location is required')
    .isLength({ max: 255 }).withMessage('Location too long'),
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high']).withMessage('Priority must be: low, medium, or high'),
];



export const statusValidation = [
  body('status')
    .notEmpty().withMessage('Status is required')
    .isIn(['pending', 'assigned', 'resolved'])
    .withMessage('Status must be: pending, assigned, or resolved'),
];
