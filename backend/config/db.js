import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cybersecurity-audit');
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
    console.log('Ensure MongoDB service is running locally or check MONGODB_URI in backend/.env');
    // We don't exit the process so the server can still run and serve pages or simulation data
  }
};

export default connectDB;
