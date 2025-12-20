import nodemailer from "nodemailer";

export async function sendMail(to: string, subject: string, html: string) {
  const host = process.env.SMTP_HOST;
  const port = parseInt(process.env.SMTP_PORT!);
  const user = process.env.SMTP_USERNAME;
  const pass = process.env.SMTP_PASSWORD;

  const transport = nodemailer.createTransport({
    host,
    port,
    secure: 465 === port ? true : false,
    auth: {
      user,
      pass,
    },
  });

  console.log(host, port, user, pass);
  await transport.sendMail({
    from: `"Jayesh Patil" <jaypatil135790@gmail.com>`,
    to,
    subject,
    html,
  });

  return;
}
