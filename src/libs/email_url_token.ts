export default function getUrl(str: string) {
  return `http://localhost:${process.env.PORT}/api/verify-email?token=${str}`;
}
