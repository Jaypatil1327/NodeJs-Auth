import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../../models/userModel";
const verifyEmail = async (req: Request, res: Response) => {
  try {
    const token = req.query.token as string;
    // verify email :
    const verifiedToken = jwt.verify(token, process.env.JWT_SECRET_KEY!) as {
      token: string;
    };

    if (verifiedToken.token) {
      const updateUser = await User.findByIdAndUpdate(verifiedToken.token, {
        isEmailVerified: true,
      });

      res.status(201).json({
        success: true,
        message: "User is verified successfully",
        updateUser,
      });
    } else throw new Error("Invalid token");
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error instanceof Error ? error.message : "internal server error",
    });
  }
};

export default verifyEmail;
