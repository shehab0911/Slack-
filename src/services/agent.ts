import { fetchCaseContext, fetchCustomerTravelHistory } from "./db";
import { searchHistory } from "./search";
import { maskObject, maskPii } from "./pii";
import { sendSlackReply } from "./slackClient";
import { config } from "../config";
import axios from "axios";

export async function processSlackCaseRequest(payload: any) {
  const caseId = payload.text?.trim() || payload.event?.text?.trim();
  if (!caseId) {
    throw new Error("Missing case ID");
  }

  const caseContext = await fetchCaseContext(caseId);
  if (!caseContext) {
    return await sendSlackReply(payload, `Case ${caseId} was not found.`);
  }

  const history = await searchHistory(caseId, caseContext.customerId);
  const travelHistory = await fetchCustomerTravelHistory(
    caseContext.customerId,
  );

  const enrichedContext = {
    caseContext: maskObject(caseContext),
    travelHistory: travelHistory.map((item: any) => maskObject(item)),
    searchHistory: history.map((item: any) => ({
      ...item,
      source: maskObject(item.source as Record<string, unknown>),
    })),
  };

  const ragContext = buildRagPayload(caseContext, travelHistory, history);
  const agentResponse = await runLangGraphWorkflow(ragContext);
  const displayResponse = maskPii(agentResponse.answer);

  return await sendSlackReply(payload, displayResponse);
}

function buildRagPayload(
  caseContext: any,
  travelHistory: any[],
  history: any[],
) {
  const documents = [
    { role: "system", content: `Case data: ${JSON.stringify(caseContext)}` },
    {
      role: "system",
      content: `Recent trips: ${JSON.stringify(travelHistory)}`,
    },
    { role: "system", content: `Related history: ${JSON.stringify(history)}` },
  ];
  return {
    model: config.LLM_MODEL,
    topK: config.RAG_TOP_K,
    documents,
    prompt: `Create an itinerary or reply draft based on the case and customer travel history. Keep it concise, professional, and safe for privacy.`,
  };
}

async function runLangGraphWorkflow(payload: any) {
  const response = await axios.post(
    "https://api.langgraph.com/v1/workflows/execute",
    payload,
    {
      headers: {
        Authorization: `Bearer ${config.LANGGRAPH_API_KEY}`,
        "Content-Type": "application/json",
      },
    },
  );
  return response.data;
}
