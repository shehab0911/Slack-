import { WebClient } from "@slack/web-api";
import { config } from "../config";

const slack = new WebClient(config.SLACK_BOT_TOKEN);

export async function sendSlackReply(requestBody: any, text: string) {
  const channel =
    requestBody.channel_id || requestBody.event?.channel || requestBody.channel;
  if (!channel) {
    throw new Error("Unable to determine Slack channel");
  }

  return slack.chat.postMessage({
    channel,
    text,
    mrkdwn: true,
  });
}
