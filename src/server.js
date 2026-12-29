const app = require("./app");
const path = require("path");
const dotenv = require("dotenv");
const connectDatabase = require("./config/database");

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const cloudinary = require("cloudinary").v2;

const startServer = async () => {
  try {
    await connectDatabase();

    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_NAME,
      api_key: process.env.CLOUDINARY_KEY,
      api_secret: process.env.CLOUDINARY_SECRET,
      secure: true,
    });

    const port = Number(process.env.PORT) || 5000;
    const server = app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });

    const shutdown = (signal) => {
      console.log(`${signal} received. Shutting down gracefully.`);
      server.close(() => process.exit(0));
    };

    process.once("SIGTERM", () => shutdown("SIGTERM"));
    process.once("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
