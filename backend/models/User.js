import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters']
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
    },
    passwordHash: {
      type: String,
      required: true,
      select: false
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    isActive: {
      type: Boolean,
      default: true
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
      maxlength: 100
    },
    countryCode: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 3,
      default: ''
    },
    stateProvince: {
      type: String,
      trim: true,
      maxlength: 100,
      default: ''
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      maxlength: 100
    },
    coordinates: {
      lat: { type: Number, min: -90, max: 90, default: null },
      lng: { type: Number, min: -180, max: 180, default: null }
    },
    preferences: {
      language: {
        type: String,
        enum: ['en', 'bn', 'hi'],
        default: 'en'
      },
      unitSystem: {
        type: String,
        enum: ['metric', 'imperial'],
        default: 'metric'
      },
      timezone: {
        type: String,
        default: 'UTC'
      }
    },
    greenScore: {
      type: Number,
      default: 0,
      min: 0
    },
    unlockedAchievements: [
      {
        slug: String,
        unlockedAt: { type: Date, default: Date.now }
      }
    ],
    isDemoAccount: {
      type: Boolean,
      default: false
    }
  },
  { timestamps: true }
);

userSchema.index({ country: 1, greenScore: -1 });
userSchema.index({ greenScore: -1 });

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

userSchema.statics.hashPassword = async function (plainPassword) {
  const salt = await bcrypt.genSalt(12);
  return bcrypt.hash(plainPassword, salt);
};

export const User = mongoose.model('User', userSchema);
