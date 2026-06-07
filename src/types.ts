export interface CaseContext {
  caseId: string;
  customerId: string;
  origin: string;
  destination: string;
  departureDate: string;
  returnDate: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

export interface SearchHit {
  id: string;
  score: number;
  source: Record<string, unknown>;
}

export interface AgentResponse {
  answer: string;
  metadata?: Record<string, unknown>;
}
