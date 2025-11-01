import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  storageUsed: { type: Number, default: 0 },
  storageLimit: { type: Number, default: 10737418240 },
  role: { type: String, default: 'user' },
  avatar: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  lastLogin: Date
}, { timestamps: true });

const User = mongoose.model('User', userSchema);

async function createTestUser() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('test123', salt);

    // Create test user
    const testUser = await User.findOneAndUpdate(
      { email: 'test@example.com' },
      {
        name: 'Test User',
        email: 'test@example.com',
        password: hashedPassword,
        role: 'user',
        storageUsed: 0,
        storageLimit: 10737418240,
        isActive: true
      },
      { upsert: true, new: true }
    );

    console.log('\n✅ Test user created successfully!');
    console.log('\n📧 Login Credentials:');
    console.log('   Email: test@example.com');
    console.log('   Password: test123');
    console.log('\n👤 User Details:');
    console.log('   Name:', testUser.name);
    console.log('   ID:', testUser._id);
    console.log('   Role:', testUser.role);
    console.log('   Storage Limit: 10GB\n');

    await mongoose.connection.close();
    console.log('Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('Error creating test user:', error);
    process.exit(1);
  }
}

createTestUser();
