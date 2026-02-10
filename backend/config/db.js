import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database: ${conn.connection.name}`);

    await createIndexes();
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
  }
};

const createIndexes = async () => {
  try {
    const db = mongoose.connection.db;

    await db.collection('metertelemetries').createIndex(
      { meterId: 1, timestamp: -1 }
    );
    await db.collection('metertelemetries').createIndex(
      { timestamp: -1 }
    );

    await db.collection('vehicletelemetries').createIndex(
      { vehicleId: 1, timestamp: -1 }
    );
    await db.collection('vehicletelemetries').createIndex(
      { timestamp: -1 }
    );

    await db.collection('currentmeterstatuses').createIndex(
      { meterId: 1 },
      { unique: true }
    );

    await db.collection('currentvehiclestatuses').createIndex(
      { vehicleId: 1 },
      { unique: true }
    );
  } catch (error) {
    console.error("Index creation failed:", error.message);
  }
};

export default connectDB;
