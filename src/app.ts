import { connectDB } from "./config/db";
import cookieParser from "cookie-parser";
import express, { json } from "express";
import dotenv from "dotenv";
import authRouter from "./router/authRouter";

dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(cookieParser());

app.use("/auth", authRouter);
export default app;
