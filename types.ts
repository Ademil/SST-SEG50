
export enum RiskLevel {
  LOW = 'Baixo',
  MEDIUM = 'Médio',
  HIGH = 'Alto'
}

export enum PPEStatus {
  CONFORME = 'Conforme',
  NAO_CONFORME = 'Não conforme',
  NAO_IDENTIFICAVEL = 'Não identificável pela imagem'
}

export interface PPEItem {
  item: string;
  status: PPEStatus;
  observacao?: string;
}

export interface AnalysisResult {
  atividadeIdentificada: string;
  episAvaliados: PPEItem[];
  naoConformidadesEncontradas: string[];
  grauDeRisco: RiskLevel;
  embasamentoLegal: string[];
  recomendacoesTecnicas: string[];
  conclusaoTecnica: string;
}

export interface HistoryEntry {
  id: string;
  date: string;
  image: string;
  result: AnalysisResult;
}
