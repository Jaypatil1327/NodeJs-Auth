import { NextFunction, Response, Request } from "express";
import { verifyToken } from "../libs/token";
import User from "../models/userModel";
import { JsonWebTokenError } from "jsonwebtoken";

export const validateAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer")) {
      return res.status(401).json({
        message: "no token present please provide valid token",
      });
    }

    const token = req.headers.authorization?.split(" ")[1];
    const payload = verifyToken(token!) as {
      userId: string;
      role: "user" | "admin";
      tokenVersion: number;
    };

    if (!payload) {
      return res.status(401).json({
        success: false,
        message: "invalid token",
      });
    }

    const user = await User.findById(payload.userId);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "no user found",
      });
    }

    if (payload.tokenVersion !== user.tokenVersion) {
      return res.status(401).json({
        success: false,
        message: "mismatch of token! try again later",
      });
    }

    req.user = {
      name: user.name,
      email: user.email,
      isEmailVerified: user.isValidPassword,
      tokenVersion: user.tokenVersion,
      role: user.role,
    };

    next();
  } catch (error) {
    return res.status(404).json({
      message: error instanceof Error ? error.message : "internal server error",
    });
  }
};
