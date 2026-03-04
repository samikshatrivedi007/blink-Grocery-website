import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
    try {
        const mongoUri = process.env.MONGO_URI;
        if (!mongoUri) {
            console.error('❌ MONGO_URI is not defined in .env');
            return;
        }
        await mongoose.connect(mongoUri);
        console.log('✅ MongoDB connected');
    } catch (err: any) {
        console.error('❌ MongoDB connection failed:', err.message);
        console.error('   → Check your MONGO_URI in .env and ensure your Atlas cluster is running and your IP is whitelisted.');
        // Do NOT exit — allow the HTTP server to keep running so you can see the error
    }
};

export default connectDB;