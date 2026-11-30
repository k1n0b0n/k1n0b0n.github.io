export interface BudgetMeasure {
  bytes: number;
  requests: number;
  external: string[];
  fonts: { file: string; bytes: number }[];
}
export function findResources(html: string): string[];
export function externalReferences(html: string, css: string): string[];
export function evaluateBudget(measure: BudgetMeasure): string[];
export const MAX_SCRIPT_BYTES: number;
export function findInlineScripts(html: string): string[];
export function findMotifVariants(html: string): { source: string; formes: string[] } | null;
export function evaluateScripts(scripts: string[]): string[];
