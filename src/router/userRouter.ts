import { Router } from "express";
import { registerUser } from "../controller/Auth/auth.controller";
import verifyEmail from "../controller/Auth/verify.email";

const userRouter = Router();

userRouter.get("/register_user", registerUser);
userRouter.get("/verify-email", verifyEmail);

export default userRouter;
