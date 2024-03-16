import mongoose from "mongoose";

export async function connectToDb() {
  const connectionParams = {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    dbName: "photographyTestDb",
  };
  try {
    await mongoose.connect(process.env.MONGODB_URI, connectionParams);

    const connection = mongoose.connection;

    connection.on("connected", () => {
      console.log("MongoDB connected successfully");
    });

    connection.on("error", (err) => {
      console.log(
        "MongoDB connection error. Please make sure MongoDB is running. " + err
      );
      process.exit();
    });
  } catch (error) {
    console.log("Error connecting to MongoDB");
    console.error(error);
    process.exit();
  }
}