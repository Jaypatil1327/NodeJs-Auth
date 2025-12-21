import "express";

declare global {
  namespace Express {
    interface Request {
      user?: {
        name: string;
        email: string;
        tokenVersion: number;
        isEmailVerified: boolean;
        role: "admin" | "user";
      };
    }
  }
}
