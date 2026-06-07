import { Client } from "@opensearch-project/opensearch";
import { config } from "../config";

const client = new Client({
  node: config.OPENSEARCH_ENDPOINT,
  ssl: { rejectUnauthorized: false },
});

export async function searchHistory(caseId: string, customerId: string) {
  const query = {
    size: 10,
    query: {
      bool: {
        should: [{ match: { caseId } }, { match: { customerId } }],
      },
    },
  };

  const result = await client.search<any>({
    index: "case-history",
    body: query,
  });
  const hits = (result.body as any).hits?.hits ?? [];
  return hits.map((hit: any) => ({
    id: hit._id,
    score: hit._score ?? 0,
    source: hit._source,
  }));
}
