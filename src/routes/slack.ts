import express from "express";
import { verifySlackRequest } from "../services/auth";
import { processSlackCaseRequest } from "../services/agent";

const router = express.Router();

router.post("/events", verifySlackRequest, async (req, res) => {
  try {
    const { type, challenge, event } = req.body;

    if (type === "url_verification") {
      return res.status(200).send({ challenge });
    }

    if (event?.type === "app_mention" || event?.type === "message") {
      await processSlackCaseRequest(event);
      return res.status(200).send({ ok: true });
    }

    return res.status(200).send({ ok: true });
  } catch (error) {
    console.error("Slack event handler error", error);
    return res.status(500).send({ error: "internal_error" });
  }
});

router.post("/commands", verifySlackRequest, async (req, res) => {
  try {
    const payload = req.body;
    await processSlackCaseRequest(payload);
    return res.status(200).send("Processing your request...");
  } catch (error) {
    console.error("Slack command handler error", error);
    return res.status(500).send("Internal server error");
  }
});

export default router;
