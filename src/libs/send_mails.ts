import nodemailer from "nodemailer";

export async function sendMail(to: string, subject: string, html: string) {
  const transport = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: "jaypatil135790@gmail.com",
      pass: "uzoyotvhnpvqevvp",
    },
  });
  await transport.sendMail({
    to,
    subject,
    html,
  });

  return;
}
