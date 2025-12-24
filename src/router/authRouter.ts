import { Router } from "express";
import {
  resetPassword,
  loginUser,
  registerUser,
  forgetPassword,
} from "../controller/Auth/auth.controller";
import verifyEmail from "../controller/Auth/verify.email";
import { logOut, refreshHandler } from "../controller/Auth/refresh.controller";

import { google } from "googleapis";
import {
  AuthorizedUser,
  startGoogleAuth,
} from "../controller/GoogleAuth/googleAuth";
import { validateAccessToken } from "../middleware/accessToken";
import {
  twoFASetup,
  twoFAVerifyHandler,
} from "../controller/Authenticator/setupAuth";
import {
  getUserDetails,
  setupGitLogin,
} from "../controller/GithubAuth/setupgitAuth";

const authRouter = Router();

authRouter.post("/register", registerUser);
authRouter.get("/verify-email", verifyEmail);
authRouter.post("/login", loginUser);
authRouter.post("/logout", logOut);
authRouter.post("/refresh", refreshHandler);
authRouter.post("/forget-password", resetPassword);
authRouter.post("/reset-password", forgetPassword);
authRouter.get("/test", startGoogleAuth);
authRouter.get("/google", AuthorizedUser);
authRouter.post("/2fa/setup", validateAccessToken, twoFASetup);
authRouter.post("/2fa/verify", validateAccessToken, twoFAVerifyHandler);
authRouter.get("/git/login", setupGitLogin);
authRouter.get("/git/authorized", getUserDetails);

export default authRouter;
