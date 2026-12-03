import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 254
  },
  password: {
    type: String,
    required: true,
    select: false
  },
  isBootstrapAccount: {
    type: Boolean,
    select: false
  }
}, {
  timestamps: true
});

userSchema.index(
  { isBootstrapAccount: 1 },
  { unique: true, partialFilterExpression: { isBootstrapAccount: true } }
);

const User = mongoose.model('User', userSchema);
export default User;
