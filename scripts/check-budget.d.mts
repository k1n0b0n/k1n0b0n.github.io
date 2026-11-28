export interface BudgetMeasure {
  bytes: number;
  requests: number;
  external: string[];
  fonts: { file: string; bytes: number }[];
}
export function findResources(html: string): string[];
export function externalReferences(html: string, css: string): string[];
export function evaluateBudget(measure: BudgetMeasure): string[];
