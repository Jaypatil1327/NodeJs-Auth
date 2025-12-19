import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import User from "../../models/userModel";
import { success } from "zod";
const verifyEmail = async (req: Request, res: Response) => {
  try {
    const token = req.query.token as string;
    // verify email :
    const verifiedToken = jwt.verify(token, process.env.JWT_SECRET_KEY!) as {
      token: string;
    };

    if (verifiedToken.token) {
      const getUser = await User.findById(verifiedToken.token);
      if (getUser.isEmailVerified) {
        res.status(200).json({
          success: true,
          message: "User is Already verified",
        });
      } else {
        getUser.isEmailVerified = true;
        await getUser.save();

        res.status(201).json({
          success: true,
          message: "User Verified Successfully",
        });
      }
    } else throw new Error("Invalid token");
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error instanceof Error ? error.message : "internal server error",
    });
  }
};

export default verifyEmail;
