import { Request, Response } from "express";
import User from "../../models/userModel";
import { authenticator } from "otplib";
import qrcode from "qrcode";

export const twoFASetup = async (req: Request, res: Response) => {
  const auth = req.user;

  if (!auth) {
    res.status(401).json({
      message: "not authorized user! login first",
    });
  }

  try {
    const user = await User.findOne({ email: auth?.email });
    if (!user) throw new Error("no user found");

    const service = "Google Auth By Jayesh";
    const secret = authenticator.generateSecret();

    const twoFAUrl = authenticator.keyuri(user.email, service, secret);

    user.twoFactorSecret = secret;
    await user.save();
    console.log(twoFAUrl);
    const url = await qrcode.toDataURL(twoFAUrl);
    return res
      .json({
        message: "2fa setup is done",
        otpAuthUrl: url,
        success: true,
      })
      .status(200);
  } catch (e) {
    res.status(404).json({
      message: e instanceof Error ? e.message : "internal server error",
      success: false,
    });
  }
};

export const twoFAVerifyHandler = async (req: Request, res: Response) => {
  try {
    const auth = req.user;
    const { code } = req.body;

    if (!auth || !code) {
      return res.status(401).json({
        message: "to enable 2FAuth! please enter code?",
        success: false,
      });
    }

    const user = await User.findOne({ email: auth?.email });
    if (!user) throw new Error("no user found");
    const isValidCode = authenticator.check(code, user.twoFactorSecret);
    if (!isValidCode) throw new Error("incorrect code enter correct code");

    user.isTwoFactorAuthEnable = true;
    await user.save();

    return res.status(200).json({
      message: "two factor auth is enable",
      success: true,
    });
  } catch (error) {
    res.status(404).json({
      message: error instanceof Error ? error.message : "internal server error",
    });
  }
};
