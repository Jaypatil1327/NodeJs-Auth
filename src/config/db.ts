import mongoose from "mongoose";

export const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGOOSE_URL!);
    console.log("db connect successfully");
  } catch (error) {
    console.log(
      error instanceof Error ? error.message : "pata ngi bhai ky horha"
    );

    process.exit(1);
  }
};

// ! tell this or undefined
