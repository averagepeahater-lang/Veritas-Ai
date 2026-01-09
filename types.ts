
export enum VeritasStatus {
  RED = 'RED',
  YELLOW = 'YELLOW',
  PURPLE = 'PURPLE',
  BLUE = 'BLUE'
}

export interface VeritasClaim {
  claim: string;
  status: VeritasStatus;
  verdict: string;
  evidence: string[];
  sources: string[];
  suggestion: string;
}

export interface FactCheckResult {
  claims: VeritasClaim[];
  summary: string;
  searchUrls: string[];
  fullCorrectedText: string;
}
