import { Router } from "express";
import {
  resetPassword,
  loginUser,
  registerUser,
  forgetPassword,
} from "../controller/Auth/auth.controller";
import verifyEmail from "../controller/Auth/verify.email";
import { logOut, refreshHandler } from "../controller/Auth/refresh.controller";

const authRouter = Router();

authRouter.post("/register", registerUser);
authRouter.get("/verify-email", verifyEmail);
authRouter.post("/login", loginUser);
authRouter.post("/logout", logOut);
authRouter.post("/refresh", refreshHandler);
authRouter.post("/forget-password", resetPassword);
authRouter.post("/reset-password", forgetPassword);

export default authRouter;
