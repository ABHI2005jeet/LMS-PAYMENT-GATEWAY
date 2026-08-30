import mongoose from "mongoose";

// Maximum reconnection attempts on initial server boot
const MAX_RETRIES = 3;
// Delay between initial connection retry attempts (5 seconds)
const RETRY_INTERVAL = 5000;

class DatabaseConnection {
  constructor() {
    this.retryCount = 0;
    this.isConnected = false;

    // Filter out fields in queries that do not exist in the Schema
    mongoose.set("strictQuery", true);

    // Event listener: Log successful connection and update status flag
    mongoose.connection.on("connected", () => {
      console.log("✅ MongoDB connected successfully");
      this.isConnected = true;
    });

    // Event listener: Log database runtime errors
    mongoose.connection.on("error", (err) => {
      console.error("❌ MongoDB connection error:", err);
      this.isConnected = false;
    });

    // Event listener: Handle unexpected disconnection
    mongoose.connection.on("disconnected", () => {
      console.log("⚠️ MongoDB disconnected");
      this.isConnected = false;
    });

    // Handle process termination signals to close DB connection gracefully
    process.on("SIGINT", this.handleAppTermination.bind(this));//(Ctrl+C in terminal) 
    process.on("SIGTERM", this.handleAppTermination.bind(this));//(system/cloud stop request) 
  }

  async connect() {
    try {
      // Throw error if MongoDB URI is missing from .env
      if (!process.env.MONGO_URI) {
        throw new Error("MongoDB URI is not defined in environment variables");
      }

      // Modern connection options for Mongoose 8+ / 9+
      const connectionOptions = {
        maxPoolSize: 10, // Maintain up to 10 socket connections
        serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5s before timing out
        socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
        family: 4, // Force IPv4 resolution
      };

      // Enable query logging in development mode
      if (process.env.NODE_ENV === "development") {
        mongoose.set("debug", true);
      }

      // Establish connection to MongoDB
      await mongoose.connect(process.env.MONGO_URI, connectionOptions);
      // Reset retry counter on successful connection
      this.retryCount = 0;
    } catch (error) {
      console.error("Failed to connect to MongoDB:", error.message);
      // Trigger retry mechanism on failure
      await this.handleConnectionError();
    }
  }

  async handleConnectionError() {
    if (this.retryCount < MAX_RETRIES) {
      this.retryCount++;
      console.log(`Retrying connection... Attempt ${this.retryCount} of ${MAX_RETRIES}`);
      // Wait for 5 seconds before retrying
      await new Promise((resolve) => setTimeout(resolve, RETRY_INTERVAL));
      return this.connect();
    } else {
      console.error(`Failed to connect to MongoDB after ${MAX_RETRIES} attempts`);
      // Terminate process with error code 1 if DB connection completely fails
      process.exit(1);
    }
  }

  async handleAppTermination() {
    try {
      // Safely close Mongoose connection before app shuts down
      await mongoose.connection.close();
      console.log("MongoDB connection closed through app termination");
      process.exit(0);
    } catch (err) {
      console.error("Error during database disconnection:", err);
      process.exit(1);
    }
  }

  // Utility method to inspect database connection health
  getConnectionStatus() {
    return {
      isConnected: this.isConnected,
      readyState: mongoose.connection.readyState,
      host: mongoose.connection.host,
      name: mongoose.connection.name,
    };
  }
}

// Instantiate database connection singleton
const dbConnection = new DatabaseConnection();

// Export bound functions for direct usage in index.js and health endpoints
export default dbConnection.connect.bind(dbConnection);
export const getDBStatus = dbConnection.getConnectionStatus.bind(dbConnection);