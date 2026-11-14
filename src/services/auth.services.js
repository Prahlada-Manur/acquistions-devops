import logger from '#config/logger.js';
import bcrypt from 'bcrypt';
import { db } from '#config/database.js';
import { users } from '#model/user.model.js';
import { eq } from 'drizzle-orm';
import { comparePassword } from '#utils/auth.js';

export const hashPassword = async password => {
  try {
    return await bcrypt.hash(password, 10);
  } catch (error) {
    logger.error('Password hashing failed', {
      error: error.message,
      stack: error.stack,
    });
    throw new Error('Password hashing failed', { cause: error });
  }
};

export const createUser = async ({ email, password, name, role }) => {
  try {
    const isUserPresent = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    if (isUserPresent.length > 0) {
      throw new Error('User email already exists');
    }
    const hashedPassword = await hashPassword(password);
    const now = new Date();
    const [User] = await db
      .insert(users)
      .values({
        name,
        email,
        password: hashedPassword,
        role,
        created_at: now,
        updated_at: now,
      })
      .returning({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        created_at: users.created_at,
      });
    logger.info('User created', { userId: User.id });
    return User;
  } catch (error) {
    if (error.message === 'User email already exists') {
      logger.warn('User registration rejected: email already exists');
    } else {
      logger.error('User creation failed', {
        error: error.message,
        stack: error.stack,
      });
    }
    throw error;
  }
};

export const loginUser = async ({ email, password }) => {
  try {
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        password: users.password,
        role: users.role,
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!user || !(await comparePassword(password, user.password))) {
      throw new Error('Invalid credentials');
    }
    logger.info('User authenticated', { userId: user.id });
    return {
      id: user.id,
      email: user.email,
      role: user.role,
    };
  } catch (error) {
    if (error.message === 'Invalid credentials') {
      logger.warn('Login rejected: invalid credentials');
    } else {
      logger.error('Login failed due to an internal error', {
        error: error.message,
        stack: error.stack,
      });
    }
    throw error;
  }
};
export const getUsers = async () => {
  try {
    const userList = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
        created_at: users.created_at,
      })
      .from(users)
      .orderBy(users.id);
    logger.info('Users retrieved', { count: userList.length });
    return userList;
  } catch (error) {
    logger.error('Failed to retrieve users', {
      error: error.message,
      stack: error.stack,
    });
    throw error;
  }
};
