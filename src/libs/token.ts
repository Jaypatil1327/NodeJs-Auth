import jwt from "jsonwebtoken";
export async function createAccessToken(
  userId: string,
  role: "user" | "admin",
  tokenVersion: number
) {
  const payload = { userId, role, tokenVersion };
  return jwt.sign(payload, process.env.JWT_ACCESS!, { expiresIn: "30m" });
}

export const verifyToken = (str: string) => {
  return jwt.verify(str, process.env.JWT_ACCESS!);
};

export async function createRefreshToken(userId: string, tokenVersion: number) {
  const payload = { userId, tokenVersion };
  return jwt.sign(payload, process.env.JWT_ACCESS!, {
    expiresIn: "7d",
  });
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, process.env.JWT_ACCESS!);
}
