import { Request, Response } from "express";
import { google } from "googleapis";
import User from "../../models/userModel";
import { success } from "zod";

const oauth2Client = () =>
  new google.auth.OAuth2({
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: process.env.GOOGLE_REDIRECT_URL,
  });

export const startGoogleAuth = async (req: Request, res: Response) => {
  4;

  try {
    const client = oauth2Client();

    const url = client.generateAuthUrl({
      scope: ["openid", "profile", "email"],
      access_type: "offline",
      prompt: "consent",
    });

    if (!url) throw new Error("unable to fetch url try again later");
    res.redirect(url);
  } catch (e) {
    res.json({
      message: e instanceof Error ? e.message : "internal server error",
    });
  }
};

export const AuthorizedUser = async (req: Request, res: Response) => {
  try {
    const code = req.query.code as string;

    if (!code) {
      return res.status(400).json({ message: "No code received" });
    }

    const client = oauth2Client();
    const { tokens } = await client.getToken(code);

    if (!tokens) throw new Error("invalid token");
    client.setCredentials(tokens);

    const oauth2 = google.oauth2({
      version: "v2",
      auth: client,
    });

    const { data } = await oauth2.userinfo.get();

    if (!data) throw new Error("no data available");

    const newlyCreatedUser = await User.create({
      email: data.email,
      name: data.name,
      isEmailVerified: data.verified_email,
      password: "managed by admin",
    });
    res.status(201).json({
      message: "Google login success",
      success: true,
    });
  } catch (e) {
    res.status(404).json({
      message: e instanceof Error ? e.message : "internal server error",
      success: false,
    });
  }
};
