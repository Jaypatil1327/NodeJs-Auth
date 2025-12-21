export default function getUrl(str: string) {
  return `http://localhost:${process.env.PORT}/auth/verify-email?token=${str}`;
}
