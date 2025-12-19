import { number, string, success, ZodError } from "zod";
import { deCrypt, hashPassword } from "../../libs/hash_password";
import User from "../../models/userModel";
import { registerSchema } from "./auth.schema";
import getUrl from "../../libs/email_url_token";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { sendMail } from "../../libs/send_mails";

const html = (username: string, urlToken: string) => `
  <div style="font-family:Arial; padding:20px;">
    <h2>Welcome, ${username}! 🎉</h2>
    <p>Thanks for signing up. Please verify your email to continue.</p>
    <a href="${urlToken}" 
       style="background:#4f46e5;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none;">
       Verify Email
    </a>
    <p style="margin-top:12px;">Or open this link:</p>
    <p>${urlToken}</p>
  </div>
`;

const registerUser = async (req: Request, res: Response) => {
  try {
    const validateData = registerSchema.safeParse(req.body);
    console.log(validateData);
    if (validateData.success) {
      const { email, name, password } = validateData.data;
      const hashPass = await hashPassword(password);

      const findUserEmail = await User.findOne({ email });

      if (!findUserEmail) {
        // User does not exist
        const newlyCreateUser = await User.create({
          email,
          name,
          password: hashPass,
          role: "user",
          isEmailVerified: false,
          isTwoFactorAuthEnable: false,
        });

        // get jwt token of send verify email

        const verifyToken = jwt.sign(
          { token: newlyCreateUser._id },
          process.env.JWT_SECRET_KEY!,
          { expiresIn: "1d" }
        );

        const urlToken = getUrl(verifyToken);

        await sendMail(
          newlyCreateUser.email,
          "verify email",
          html(newlyCreateUser.name, urlToken)
        );
        res.status(201).json({
          success: true,
          data: newlyCreateUser,
        });
      } else {
        throw new Error(`user already exists, try log in with ${email}`);
      }
    } else
      res.status(201).json({
        success: false,
        message: "something went wrong",
      });
  } catch (error) {
    if (error instanceof Error) {
      res.status(404).json({
        success: false,
        message: error.message,
      });
    } else {
      res.status(404).json({
        success: false,
        message: "unknown error occurred",
      });
    }
  }
};

const loginUser = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    const isUserPresent = await User.findOne({ email });
    if (isUserPresent) {
      const isPassCorrect = deCrypt(password, isUserPresent.password);
      if (!isPassCorrect) {
        res.status(404).json({
          success: false,
          message: "incorrect password try again later",
        });
      } else {
      }
    } else {
      res.status(404).json({
        success: false,
        message: "incorrect email / invalid formate! try again later",
      });
    }
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error instanceof Error ? error.message : "internal serve error",
    });
  }
};

export { registerUser };
