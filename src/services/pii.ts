const patterns = [
  /\b(\d{3}-\d{2}-\d{4})\b/g,
  /\b(\d{4}[ \-]?\d{4}[ \-]?\d{4}[ \-]?\d{4})\b/g,
  /\b([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})\b/g,
  /\b(\+?\d{1,3}[ \-]?\(?\d{1,4}\)?[ \-]?\d{3}[ \-]?\d{3,4})\b/g,
  /\b([A-Z]{1}\d{7}|\d{9})\b/g,
];

export function maskPii(text: string) {
  if (!text) return text;
  let output = text;
  for (const pattern of patterns) {
    output = output.replace(pattern, "[REDACTED]");
  }
  return output;
}

export function maskObject<P extends Record<string, unknown>>(payload: P) {
  const masked: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (typeof value === "string") {
      masked[key] = maskPii(value);
    } else if (Array.isArray(value)) {
      masked[key] = value.map((item) =>
        typeof item === "string" ? maskPii(item) : item,
      );
    } else {
      masked[key] = value;
    }
  }
  return masked as P;
}
