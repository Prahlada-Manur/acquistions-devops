import logger from '#config/logger.js';
import { registerSchema, loginSchema } from '#validations/auth.validation.js';
import { createUser, getUsers, loginUser } from '#services/auth.services.js';
import { generateToken } from '#utils/auth.js';
import { cookies } from '#utils/cookies.js';

export const register = async (req, res, next) => {
  try {
    const validationResult = registerSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res
        .status(400)
        .json({ error: 'Validation failed', details: validationResult.error });
    }
    const user = await createUser(validationResult.data);
    const token = generateToken().sign({
      id: user.id,
      email: user.email,
      role: user.role,
    });
    cookies.set(res, 'token', token);
    logger.info(
      `User registration request received for email: ${req.body.email}`
    );
    res.status(201).json({
      message: `User registred successfully with email: ${user.email}`,
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (error) {
    logger.error('Error in register ', error);
    if (error.message === 'User email already exists') {
      return res.status(409).json({ error: 'User email already exists' });
    }
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const validateUser = loginSchema.safeParse(req.body);
    if (!validateUser.success) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validateUser.error,
      });
    }

    const user = await loginUser(validateUser.data);
    const token = generateToken().sign({
      id: user.id,
      email: user.email,
      role: user.role,
    });
    cookies.set(res, 'token', token);
    return res.status(200).json({
      message: 'Login successful',
      user,
    });
  } catch (error) {
    if (error.message === 'Invalid credentials') {
      return res.status(401).json({
        error: 'Invalid email or password',
      });
    }

    logger.error('Error logging in', error);
    return next(error);
  }
};
export const listUsers = async (req, res, next) => {
  try {
    const users = await getUsers();
    return res
      .status(200)
      .json({ message: 'Successfully fetched all the users', data: [users] });
  } catch (error) {
    logger.error('Failed to list users', error);
    return next(error);
  }
};
