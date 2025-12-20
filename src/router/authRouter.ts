import { Router } from "express";
import { loginUser, registerUser } from "../controller/Auth/auth.controller";
import verifyEmail from "../controller/Auth/verify.email";

const authRouter = Router();

authRouter.post("/register", registerUser);
authRouter.get("/verify-email", verifyEmail);
authRouter.post("/login", loginUser);

export default authRouter;
