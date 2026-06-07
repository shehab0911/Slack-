import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import slackRoutes from "./routes/slack";
import { logger } from "./utils/logger";

declare global {
  namespace Express {
    interface Request {
      rawBody?: string;
    }
  }
}

dotenv.config();

function rawBodySaver(
  req: express.Request,
  _res: express.Response,
  buf: Buffer,
  encoding: string,
) {
  if (buf && buf.length) {
    const encodingValue = encoding as BufferEncoding | undefined;
    req.rawBody = buf.toString(encodingValue || "utf8");
  }
}

const app = express();
app.use(helmet());
app.use(
  express.urlencoded({ extended: true, verify: rawBodySaver, limit: "1mb" }),
);
app.use(express.json({ limit: "1mb", verify: rawBodySaver }));
app.use(morgan("combined"));

app.use("/slack", slackRoutes);

app.get("/health", (_req, res) => res.status(200).json({ status: "ok" }));

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  logger.info(`Slack AI case workflow service listening on port ${port}`);
});
