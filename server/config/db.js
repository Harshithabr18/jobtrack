const mongoose = require('mongoose');

/**
 * Validate MongoDB URI structure without logging credentials.
 * @param {string} uri
 */
const validateMongoUriFormat = (uri) => {
  if (!uri.startsWith('mongodb://') && !uri.startsWith('mongodb+srv://')) {
    throw new Error(
      'Invalid MONGO_URI scheme. URI must start with "mongodb://" or "mongodb+srv://".'
    );
  }

  const withoutScheme = uri.replace(/^mongodb(\+srv)?:\/\//, '');
  const authority = withoutScheme.split('/')[0];

  if (uri.startsWith('mongodb+srv://') && !authority.includes('@')) {
    throw new Error(
      'Invalid MONGO_URI format: missing "@" host separator (check for accidental line breaks in server/.env).'
    );
  }

  const hostPart = authority.includes('@')
    ? authority.slice(authority.lastIndexOf('@') + 1)
    : authority;

  if (!hostPart) {
    throw new Error('Invalid MONGO_URI format: cluster host is missing.');
  }

  if (uri.startsWith('mongodb+srv://') && /:\d+/.test(hostPart)) {
    throw new Error(
      'Invalid MONGO_URI: mongodb+srv:// URIs cannot specify a port number (remove ":27017" or encode special characters like "@" or ":" in the password).'
    );
  }
};

/**
 * Connect to MongoDB using the configured MONGO_URI environment variable.
 * @returns {Promise<typeof mongoose>}
 */
const connectDB = async () => {
  const rawUri = process.env.MONGO_URI;
  const mongoUri = typeof rawUri === 'string' ? rawUri.trim() : '';

  if (!mongoUri) {
    throw new Error(
      'MONGO_URI is not defined. Please configure MONGO_URI in server/.env (see server/.env.example).'
    );
  }

  validateMongoUriFormat(mongoUri);

  mongoose.connection.on('error', (err) => {
    console.error('MongoDB runtime connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB connection lost.');
  });

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 10000,
      family: 4,
    });

    console.log('MongoDB connected successfully');
    console.log(`Database host: ${conn.connection.host} | Name: ${conn.connection.name}`);
    return conn;
  } catch (error) {
    if (error.name === 'MongooseServerSelectionError') {
      throw new Error(
        'Could not reach MongoDB Atlas (TLS/server selection failed). Ensure your Atlas cluster is active and add 0.0.0.0/0 (or your current IPv4) under Atlas Security -> Network Access.'
      );
    }
    if (/authentication failed|bad auth/i.test(error.message)) {
      throw new Error(
        'MongoDB authentication failed. Verify the database username and password in server/.env.'
      );
    }
    throw error;
  }
};

module.exports = connectDB;
