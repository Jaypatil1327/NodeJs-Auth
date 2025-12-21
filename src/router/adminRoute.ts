import { Request, Router, Response } from "express";
import requiredRole from "../middleware/roleBaseAuth";
import { validateAccessToken } from "../middleware/accessToken";

const adminRouter = Router();

adminRouter.post(
  "/admin-control",
  validateAccessToken,
  requiredRole,
  (req: Request, res: Response) => {
    res.status(200).json({
      message: "welcome to admin route",
      success: true,
    });
  }
);

export default adminRouter;
