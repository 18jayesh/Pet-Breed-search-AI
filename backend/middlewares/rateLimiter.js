import rateLimit from 'express-rate-limit';
import { RedisStore } from 'rate-limit-redis';
import { config } from '../config/env.js';
import { redisClient } from '../config/redis.js';

const getStore = (prefix) => {
  if (redisClient && redisClient.isReady) {
    return new RedisStore({
      sendCommand: (...args) => redisClient.sendCommand(args),
      prefix: `wimpb:rl:${prefix}:`,
    });
  }
  return undefined; // In-memory fallback
};

export const generalLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.generalRateLimit,
  standardHeaders: true,
  legacyHeaders: false,
  store: getStore('general'),
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many requests from this IP address. Please try again later.',
    },
  },
});

export const aiLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: config.aiRateLimit,
  standardHeaders: true,
  legacyHeaders: false,
  store: getStore('ai'),
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many image analysis requests. Please try again later.',
    },
  },
  statusCode: 429,
});

export const adminLoginLimiter = rateLimit({
  windowMs: config.adminLoginWindowMs,
  max: config.adminLoginRateLimit,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: false,
  store: getStore('admin-login'),
  message: {
    success: false,
    error: {
      code: 'ADMIN_LOGIN_RATE_LIMITED',
      message: 'Too many login attempts from this IP. Please wait 15 minutes before trying again.',
    },
  },
  statusCode: 429,
});

export const contactLimiter = rateLimit({
  windowMs: config.rateLimitWindowMs,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  store: getStore('contact'),
  message: {
    success: false,
    error: {
      code: 'CONTACT_RATE_LIMITED',
      message: 'Too many messages sent. Please wait a few minutes before submitting again.',
    },
  },
  statusCode: 429,
});
