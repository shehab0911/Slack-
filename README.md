# Slack AI Case Workflow

Production-ready skeleton for a Slack-driven AI workflow.

## Architecture overview

1. Slack receives a case ID from user interaction.
2. Slack sends the request to backend via signed webhook.
3. Backend verifies Slack signature and authentication.
4. Backend loads case/customer/travel context from Amazon Aurora.
5. Backend retrieves related history from OpenSearch.
6. Backend performs RAG-based context search.
7. PII is masked before sending data to the LLM.
8. LangGraph / AI agent workflow orchestrates prompt and response generation.
9. Backend returns itinerary or reply draft to Slack.

## Tech stack

- Node.js + TypeScript
- Express
- Slack webhook signature verification
- AWS Aurora via RDS Data API
- OpenSearch for history retrieval
- RAG context selection
- PII masking layer
- LangGraph / AI orchestration
- Docker / Docker Compose for deployment

## Getting started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Configure environment variables:

   ```bash
   cp .env.example .env
   ```

3. Run locally:

   ```bash
   npm run dev
   ```

## Environment variables

- `PORT`
- `NODE_ENV`
- `SLACK_SIGNING_SECRET`
- `SLACK_BOT_TOKEN`
- `AWS_REGION`
- `AURORA_RESOURCE_ARN`
- `AURORA_SECRET_ARN`
- `AURORA_DATABASE`
- `OPENSEARCH_ENDPOINT`
- `OPENSEARCH_API_KEY`
- `LANGGRAPH_API_KEY`
- `LLM_MODEL`
- `RAG_TOP_K`

## Production notes

- Deploy the service behind a secure HTTPS ingress.
- Use AWS Aurora Serverless or provisioned cluster.
- Use AWS OpenSearch Service.
- Secure secrets in AWS Secrets Manager or a vault.
- Add observability via structured logging and tracing.
