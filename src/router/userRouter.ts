import { Request, Router, Response } from "express";
import { validateAccessToken } from "../middleware/accessToken";

const userRouter = Router();

userRouter.post(
  "/user-control",
  validateAccessToken,
  (req: Request, res: Response) => {
    const authHeader = req.user;
    if (!authHeader) {
      return res
        .json({
          message: "your not authorized to access this page",
          success: false,
        })
        .status(401);
    } else {
      return res
        .json({
          message: "access granted",
          success: true,
        })
        .status(200);
    }
  }
);

export default userRouter;
