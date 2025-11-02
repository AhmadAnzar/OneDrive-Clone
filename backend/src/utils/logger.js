// Simple environment-based logger utility
const isDevelopment = process.env.NODE_ENV === 'development';
const isTest = process.env.NODE_ENV === 'test';

const logger = {
  info: (...args) => {
    if (!isTest) {
      console.log('[INFO]', ...args);
    }
  },

  error: (...args) => {
    if (!isTest) {
      console.error('[ERROR]', ...args);
    }
  },

  warn: (...args) => {
    if (!isTest) {
      console.warn('[WARN]', ...args);
    }
  },

  debug: (...args) => {
    if (isDevelopment && !isTest) {
      console.log('[DEBUG]', ...args);
    }
  },

  success: (...args) => {
    if (!isTest) {
      console.log('[SUCCESS]', ...args);
    }
  }
};

export default logger;
