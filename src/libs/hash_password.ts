import bcrypt from "bcryptjs";

export async function hashPassword(str: string) {
  const salt = await bcrypt.genSalt(12);
  const hashPassword = await bcrypt.hash(str, salt);
  return hashPassword;
}

export async function deCryptPassword(pass: string, hashedStr: string) {
  const verifyPass = await bcrypt.compare(pass, hashedStr);
  return verifyPass;
}
