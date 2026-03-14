import { Injectable, Logger } from '@nestjs/common';

export interface UserCreatedEvent {
  userId: string;

  email: string;

  createdAt: string;
}

export interface UserUpdatedEvent {
  userId: string;
  email: string;
  updatedAt: string;
}

export interface UserRecord {
  userId: string;
  email: string;
  createdAt: string;
  updatedAt?: string;
}

export interface UserGetQuery {
  userId: string;
}

export interface UserDeletedEvent {
  userId: string;
  deletedAt: string;
}

export function parseUserCreatedEvent(payload: unknown): UserCreatedEvent {
  if (!isObject(payload)) {
    throw new Error('Payload must be an object');
  }

  const userId = payload.userId;

  const email = payload.email;

  const createdAt = payload.createdAt;

  if (typeof userId !== 'string' || userId.trim().length === 0) {
    throw new Error('userId is required and must be a non-empty string');
  }

  if (typeof email !== 'string' || !email.includes('@')) {
    throw new Error('email is required and must be valid');
  }

  if (typeof createdAt !== 'string' || Number.isNaN(Date.parse(createdAt))) {
    throw new Error('createdAt must be a valid ISO date string');
  }

  return {
    userId,

    email,

    createdAt,
  };
}

export function parseUserUpdatedEvent(payload: unknown): UserUpdatedEvent {
  if (!isObject(payload)) {
    throw new Error('Payload must be an object');
  }

  const userId = payload.userId;

  const email = payload.email;

  const updatedAt = payload.updatedAt;

  if (typeof userId !== 'string' || userId.trim().length === 0) {
    throw new Error('userId is required and must be a non-empty string');
  }

  if (typeof email !== 'string' || !email.includes('@')) {
    throw new Error('email is required and must be valid');
  }

  if (typeof updatedAt !== 'string' || Number.isNaN(Date.parse(updatedAt))) {
    throw new Error('updatedAt must be a valid ISO date string');
  }

  return {
    userId,

    email,

    updatedAt,
  };
}

export function parseUserGetQuery(payload: unknown): UserGetQuery {
  if (!isObject(payload)) {
    throw new Error('Payload must be an object');
  }

  const userId = payload.userId;

  if (typeof userId !== 'string' || userId.trim().length === 0) {
    throw new Error('userId is required and must be a non-empty string');
  }

  return {
    userId,
  };
}

export function parseUserDeletedEvent(payload: unknown): UserDeletedEvent {
  if (!isObject(payload)) {
    throw new Error('Payload must be an object');
  }

  const userId = payload.userId;
  const deletedAt = payload.deletedAt;

  if (typeof userId !== 'string' || userId.trim().length === 0) {
    throw new Error('userId is required and must be a non-empty string');
  }

  if (typeof deletedAt !== 'string' || Number.isNaN(Date.parse(deletedAt))) {
    throw new Error('deletedAt must be a valid ISO date string');
  }

  return {
    userId,
    deletedAt,
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

@Injectable()
export class UsersServiceService {
  private readonly logger = new Logger(UsersServiceService.name);
  private readonly usersById = new Map<string, UserRecord>();

  // Service method that processes one user-created event payload.
  processUserCreated(payload: unknown): UserCreatedEvent {
    const event = parseUserCreatedEvent(payload);

    if (this.usersById.has(event.userId)) {
      throw new Error(`userId ${event.userId} already exists`);
    }

    this.usersById.set(event.userId, {
      userId: event.userId,
      email: event.email,
      createdAt: event.createdAt,
    });

    this.logger.log(
      `Processed user.created event for userId=${event.userId} email=${event.email}`,
    );

    return event;
  }

  processUserUpdated(payload: unknown): UserUpdatedEvent {
    const event = parseUserUpdatedEvent(payload);
    const existingUser = this.usersById.get(event.userId);

    if (!existingUser) {
      throw new Error(`userId ${event.userId} was not found`);
    }

    existingUser.email = event.email;
    existingUser.updatedAt = event.updatedAt;

    this.logger.log(
      `Processed user.updated event for userId=${event.userId} email=${event.email}`,
    );

    return event;
  }

  getUserById(payload: unknown): UserRecord {
    const query = parseUserGetQuery(payload);

    const user = this.usersById.get(query.userId);

    if (!user) {
      throw new Error(`userId ${query.userId} was not found`);
    }

    this.logger.log(`Resolved user.get for userId=${query.userId}`);

    return { ...user };
  }

  processUserDeleted(payload: unknown): UserDeletedEvent {
    const event = parseUserDeletedEvent(payload);

    if (!this.usersById.has(event.userId)) {
      throw new Error(`userId ${event.userId} was not found`);
    }

    this.usersById.delete(event.userId);

    this.logger.log(`Processed user.deleted event for userId=${event.userId}`);

    return event;
  }
}
