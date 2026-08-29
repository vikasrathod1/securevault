import { db } from './database';
import type { UserRecord } from '../types';

export const userRepository = {
  async create(user: UserRecord) {
    await db.users.add(user);

    return user;
  },

  async getById(id: string) {
    return await db.users.get(id);
  },

  async findByEmail(email: string) {
    return await db.users
      .where('email')
      .equals(email.trim().toLowerCase())
      .first();
  },

  async findByPhone(phone: string) {
    return await db.users
      .where('phone')
      .equals(phone.trim())
      .first();
  },

  async findByIdentifier(identifier: string) {
    const value = identifier.trim();

    // Email
    if (value.includes('@')) {
      return await this.findByEmail(value);
    }

    // Phone
    return await this.findByPhone(value);
  },

  async getAll() {
    return await db.users.toArray();
  },
};