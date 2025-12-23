import { number, string, success, ZodError } from "zod";
import { deCryptPassword, hashPassword } from "../../libs/hash_password";
import User from "../../models/userModel";
import { loginSchema, registerSchema } from "./auth.schema";
import getUrl from "../../libs/email_url_token";
import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { sendMail } from "../../libs/send_mails";
import { createAccessToken, createRefreshToken } from "../../libs/token";
import crypto from "crypto";
import { authenticator } from "otplib";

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
    const validateData = loginSchema.safeParse(req.body);
    if (!validateData.success) {
      return res.status(404).json({
        message: validateData.error,
        success: false,
      });
    }

    const { email, password } = validateData.data!;
    const isUserExist = await User.findOne({ email });
    if (!isUserExist) {
      return res.status(404).json({
        success: false,
        message: "User does not exist",
      });
    }

    const isValidPassword = await deCryptPassword(
      password,
      isUserExist.password
    );
    if (!isValidPassword) {
      return res.status(404).json({
        success: false,
        message: "invalid password",
      });
    }

    if (!isUserExist.isEmailVerified) {
      return res.status(403).json({
        success: false,
        message: "please verify mail before login",
      });
    }

    if (isUserExist.isTwoFactorAuthEnable) {
      const code = req.body.code as string;
      if (!code) {
        return res.status(401).json({
          message: "two factor auth is enable so code is required",
          success: false,
        });
      }

      const isCodeValid = authenticator.check(
        code,
        isUserExist.twoFactorSecret
      );

      if (!isCodeValid) {
        return res.status(404).json({
          message: "token expired",
          success: false,
        });
      }
    }

    const getAccessToken = await createAccessToken(
      isUserExist._id,
      isUserExist.role,
      isUserExist.tokenVersion
    );
    const getRefreshToken = await createRefreshToken(
      isUserExist._id,
      isUserExist.tokenVersion
    );

    return res
      .cookie("refreshToken", getRefreshToken, {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      })
      .status(200)
      .json({
        accessToken: getAccessToken,
        success: true,
        id: isUserExist._id,
        role: isUserExist.role,
        name: isUserExist.name,
        twoFactorAuth: isUserExist.isTwoFactorAuthEnable,
      });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: "internal server error",
    });
  }
};

const resetPassword = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      res.status(200).json({
        message: "mail send successfully to " + email,
        success: false,
      });
    }

    // generate salt
    const salt = crypto.randomBytes(16).toString("hex");
    const tokenHashed = crypto.createHash("sha256").update(salt).digest("hex");

    user.resetPasswordToken = tokenHashed;
    user.resetPasswordExpires = new Date(Date.now() + 13 * 60 * 100);
    await user.save();

    const resetPasswordUrl = `http://localhost:8000/auth/reset-password?token=${salt}`;
    await sendMail(
      email,
      "reset password mail",
      `<p>reset password mail</p>
        <a href=${resetPasswordUrl}>Click here to reset password</a>
      `
    );

    res.status(200).json({
      success: true,
      message: "mail send successfully",
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error instanceof Error ? error.message : "internal server error",
    });
  }
};

const forgetPassword = async (req: Request, res: Response) => {
  try {
    const { token, password } = req.body as {
      token: string;
      password: string;
    };
    console.log(token, password);
    if (!token || !password) {
      return res.status(404).json({
        message: "no token/password found",
        success: false,
      });
    }

    if (password.length < 6) {
      return res.status(404).json({
        success: false,
        message: "invalid password",
      });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    console.log(hashedToken);
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
      // prev token date must be greater that current take ( x > y )
    });

    if (!user) {
      return res.status(404).json({
        message: "try again later! something went wrong",
        success: false,
      });
    }
    user.password = password;
    user.resetPasswordExpires = undefined;
    user.resetPasswordToken = undefined;
    await user.save();

    return res
      .json({
        success: true,
        message: "password updated successfully",
      })
      .status(200);
  } catch (error) {
    return res
      .json({
        success: false,
        message: "internal server error",
      })
      .status(404);
  }
};
export { registerUser, loginUser, resetPassword, forgetPassword };
