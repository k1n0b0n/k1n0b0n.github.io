export function findTerms(haystack: string, terms: string[]): string[];
export function findPhones(text: string): string[];
export function parseTerms(raw: string): string[];
export function resolveTerms(options: {
  env: Record<string, string | undefined>;
  fileContent: string | null;
}): string[];
