import { number, string, success, ZodError } from "zod";
import { hashPassword } from "../../libs/hash_password";
import User from "../../models/userModel";
import { registerSchema } from "./auth.schema";
import getUrl from "../../libs/email_url_token";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { sendMail } from "../../libs/send_mails";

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
          `
            <h3>Welcome to our application mr/mrs ${newlyCreateUser.name}</h3>
            <a href="${urlToken}">Click to Verify mail</a>
          `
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

export { registerUser };
