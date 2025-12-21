import { Request, Response } from "express";
import { createRefreshToken, verifyRefreshToken } from "../../libs/token";
import User from "../../models/userModel";

export const refreshHandler = async (req: Request, res: Response) => {
  try {
    const cookie = req.cookies?.refreshToken;
    if (cookie === undefined) {
      return res.status(401).json({
        message: "your not authorized! try login first",
        success: false,
      });
    }
    const payload = verifyRefreshToken(cookie) as {
      userId: string;
      tokenVersion: string;
    };

    if (!payload) {
      return res.status(401).json({
        message: "invalid token",
        success: false,
      });
    }

    const user = await User.findById(payload.userId);
    if (!user) {
      return res.status(401).json({
        message: "no user found!",
        success: false,
      });
    }
    if (user.tokenVersion !== payload.tokenVersion) {
      return res.status(401).json({
        message: "something went wrong! try again later",
        success: false,
      });
    }

    const generateRefreshToken = createRefreshToken(
      user._id,
      user.tokenVersion
    );
    return res
      .cookie("refreshToken", generateRefreshToken, {
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        sameSite: "lax",
      })
      .status(200)
      .json({
        message: "verified access token successfully",
        success: true,
      });
  } catch (error) {
    res.status(404).json({
      message: "internal server error!",
      success: false,
    });
  }
};

export const logOut = async (req: Request, res: Response) => {
  res.clearCookie("refreshToken").status(200).json({
    success: true,
    message: "logout successfully",
  });
};
