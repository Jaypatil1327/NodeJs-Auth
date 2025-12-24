import { Request, Response } from "express";
import queryString from "query-string";

export const setupGitLogin = async (req: Request, res: Response) => {
  const params = queryString.stringify({
    client_id: process.env.GITHUB_ClIENT_ID,
    redirect_uri: process.env.GITHUB_CALLBACK_URL,
    scope: "user:email",
    prompt: "select-account",
    allow_signup: true,
  });

  res.redirect("https://github.com/login/oauth/authorize?" + params);
};

export const getUserDetails = async (req: Request, res: Response) => {
  const { code } = req.query as { code: string };
  console.log(code);
  const params = queryString.stringify({
    client_id: process.env.GITHUB_ClIENT_ID,
    client_secret: process.env.GITHUB_ClIENT_SECRET,
    code: code,
  });

  const getAccessToken = await fetch(
    `https://github.com/login/oauth/access_token?${params}`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
    }
  );

  const data = await getAccessToken.json();
  console.log(data);
  const fetchUserDetails = await fetch("https://api.github.com/user/emails", {
    method: "GET",
    headers: {
      Authorization: `Bearer ${data.access_token}`,
    },
  });
  const dt = await fetchUserDetails.json();
  return res.status(200).json({
    data: dt,
  });
};
