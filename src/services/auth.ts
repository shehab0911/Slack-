import crypto from "crypto";
import { Request, Response, NextFunction } from "express";
import { config } from "../config";

export function verifySlackRequest(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const signingSecret = config.SLACK_SIGNING_SECRET;
  const timestamp = req.headers["x-slack-request-timestamp"] as string;
  const signature = req.headers["x-slack-signature"] as string;
  const rawBody = req.rawBody || JSON.stringify(req.body);

  if (!timestamp || !signature) {
    return res.status(401).send("Missing Slack signature headers");
  }

  const fiveMinutes = 60 * 5;
  const age = Math.abs(Math.floor(Date.now() / 1000) - Number(timestamp));
  if (age > fiveMinutes) {
    return res.status(401).send("Request too old");
  }

  const baseString = `v0:${timestamp}:${rawBody}`;
  const digest = `v0=${crypto
    .createHmac("sha256", signingSecret)
    .update(baseString, "utf8")
    .digest("hex")}`;

  if (!crypto.timingSafeEqual(Buffer.from(digest), Buffer.from(signature))) {
    return res.status(401).send("Invalid Slack signature");
  }

  next();
}
