import app from "./app";
import http from "http";

function startServer() {
  try {
    const port = parseInt(process.env.PORT!);
    app.listen(port, () => {
      console.log(`http://localhost:${port}`);
    });
  } catch (e) {
    if (e instanceof Error) {
      console.log(e.message);
    }
    process.exit(1);
  }
}

startServer();
