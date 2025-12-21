import { NextFunction, Request, Response } from "express";

function requiredRole(req: Request, res: Response, next: NextFunction) {
  try {
    const user = req.user;
    if (!req.user) {
      return res.status(401).json({
        message: "role required",
        success: false,
      });
    }

    if (user?.role === "user") {
      return res.status(401).json({
        message: "your not authorized to access this page/site",
        success: false,
      });
    }

    next();
  } catch (error) {
    res.json(404).json({
      message: "something went wrong",
      success: false,
    });
  }
}

export default requiredRole;
