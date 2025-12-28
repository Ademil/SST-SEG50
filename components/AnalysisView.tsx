
import React from 'react';
import { AnalysisResult, PPEStatus } from '../types';

interface AnalysisViewProps {
  result: AnalysisResult;
  image: string;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ result, image }) => {
  const handlePrint = () => {
    // Garante que o scroll suba para capturar a primeira página corretamente
    window.scrollTo({ top: 0, behavior: 'instant' });
    
    // Pequena pausa para o navegador processar o reposicionamento
    setTimeout(() => {
      window.print();
    }, 500);
  };

  const getStatusText = (status: PPEStatus) => {
    switch (status) {
      case PPEStatus.CONFORME: return 'CONFORME';
      case PPEStatus.NAO_CONFORME: return 'NÃO CONFORME';
      default: return 'NÃO IDENTIFICADO';
    }
  };

  const reportId = `SG-INS-${Math.floor(Math.random() * 90000) + 10000}`;
  const today = new Date().toLocaleDateString('pt-BR');

  return (
    <div className="flex flex-col items-center animate-fadeIn pb-20 print:pb-0 print:block">
      {/* Barra de Ação Fixa - Agora muito mais visível */}
      <div className="sticky top-[72px] z-40 w-full max-w-[21cm] mb-8 print:hidden">
        <div className="bg-blue-600 text-white p-4 sm:p-6 rounded-2xl shadow-2xl flex flex-col sm:flex-row justify-between items-center gap-4 border-2 border-blue-400">
          <div className="flex items-center space-x-4">
            <div className="bg-white/20 p-3 rounded-xl animate-pulse">
              <i className="fas fa-check-double text-2xl"></i>
            </div>
            <div>
              <h4 className="font-black text-lg uppercase tracking-tight leading-none">Laudo Técnico Concluído</h4>
              <p className="text-blue-100 text-xs mt-1 font-medium">Clique no botão ao lado para gerar o arquivo PDF.</p>
            </div>
          </div>
          <button 
            onClick={handlePrint}
            className="w-full sm:w-auto bg-white text-blue-700 hover:bg-blue-50 px-8 py-3 rounded-xl font-black flex items-center justify-center transition-all shadow-lg active:scale-95 group"
          >
            <i className="fas fa-file-pdf mr-3 text-xl group-hover:scale-110 transition-transform"></i> EXPORTAR PARA PDF
          </button>
        </div>
      </div>

      {/* ABNT Document Container */}
      <div id="abnt-report" className="report-container bg-white shadow-2xl print:shadow-none w-full max-w-[21cm] text-black print:max-w-none print:w-full">
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Libre+Baskerville:wght@400;700&display=swap');

          :root {
            --font-main: 'Times New Roman', Times, serif;
          }

          .report-container {
            font-family: var(--font-main);
            color: #000;
            counter-reset: page-counter;
          }

          @media screen {
            .abnt-page {
              width: 21cm;
              min-height: 29.7cm;
              padding: 3cm 2cm 2cm 3cm;
              margin: 0 auto 2cm auto;
              background: white;
              position: relative;
              box-sizing: border-box;
            }
          }

          @media print {
            @page {
              size: A4 portrait;
              margin: 0;
            }
            body {
              margin: 0;
              padding: 0;
              background: white !important;
              -webkit-print-color-adjust: exact;
            }
            .report-container {
              width: 21cm;
              margin: 0 auto;
              padding: 0;
              display: block;
            }
            .abnt-page {
              width: 21cm;
              height: 29.7cm;
              padding: 3cm 2cm 2cm 3cm;
              margin: 0;
              page-break-after: always;
              box-sizing: border-box;
              position: relative;
              display: block;
              background: white !important;
            }
            .no-print { display: none !important; }
            .abnt-table { page-break-inside: avoid; }
            .signature-block { page-break-inside: avoid; }
          }

          .abnt-title {
            text-align: center;
            font-weight: bold;
            font-size: 16pt;
            text-transform: uppercase;
            margin-top: 4cm;
          }

          .abnt-subtitle {
            text-align: center;
            font-weight: bold;
            font-size: 14pt;
            margin-top: 1cm;
            text-transform: uppercase;
          }

          .abnt-h1 {
            font-weight: bold;
            font-size: 12pt;
            text-transform: uppercase;
            margin-top: 1cm;
            margin-bottom: 0.5cm;
            border-bottom: 1px solid #000;
            padding-bottom: 2px;
          }

          .abnt-text {
            text-align: justify;
            font-size: 12pt;
            line-height: 1.5;
            margin-bottom: 0.5cm;
            text-indent: 1.25cm;
          }

          .abnt-list {
            text-align: justify;
            font-size: 12pt;
            line-height: 1.5;
            margin-left: 1.25cm;
            margin-bottom: 0.5cm;
          }

          .abnt-footer {
            position: absolute;
            bottom: 2cm;
            right: 2cm;
            font-size: 10pt;
            font-family: Arial, sans-serif;
          }

          .abnt-footer::after {
            counter-increment: page-counter;
            content: "Página " counter(page-counter);
          }

          .abnt-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 0.5cm;
            font-size: 11pt;
          }

          .abnt-table th, .abnt-table td {
            border: 1px solid #000;
            padding: 8px;
            text-align: left;
          }

          .abnt-table th {
            background-color: #f0f0f0 !important;
            text-transform: uppercase;
            font-weight: bold;
          }

          .signature-block {
            margin-top: 2cm;
            text-align: center;
          }

          .line {
            width: 8cm;
            border-top: 1px solid #000;
            margin: 0 auto 5px auto;
          }

          .capa-header {
            text-align: center;
            font-weight: bold;
            font-size: 14pt;
            text-transform: uppercase;
          }
        `}</style>

        {/* --- PAGE 1: CAPA --- */}
        <div className="abnt-page">
          <div className="capa-header">
            SAFETYGUARD AI - ENGENHARIA E TECNOLOGIA<br/>
            SISTEMA DE INSPEÇÃO AUTOMATIZADA DE SST
          </div>

          <div className="abnt-title">
            Relatório Técnico de Inspeção de Segurança e Saúde no Trabalho
          </div>
          
          <div className="abnt-subtitle">
            Avaliação de Conformidade Normativa (NRs)
          </div>

          <div style={{ marginTop: '6cm', textAlign: 'center', fontSize: '12pt' }}>
            <strong>Local da Inspeção:</strong> Canteiro de Obras / Ambiente Operacional<br/>
            <strong>Identificação da Obra:</strong> Referência Fotográfica ID {reportId}<br/>
            <strong>Responsável Técnico:</strong> SafetyGuard AI Specialist
          </div>

          <div style={{ position: 'absolute', bottom: '3cm', left: '0', right: '0', textAlign: 'center', fontSize: '12pt', fontWeight: 'bold' }}>
            BRASIL<br/>
            {new Date().getFullYear()}
          </div>
          <div className="abnt-footer"></div>
        </div>

        {/* --- PAGE 2: CONTEÚDO TÉCNICO --- */}
        <div className="abnt-page">
          <h2 className="abnt-h1">1. Introdução</h2>
          <p className="abnt-text">
            Este documento apresenta o Laudo Técnico de Inspeção, emitido com o propósito de avaliar as condições de Segurança e Saúde no Trabalho (SST) em ambiente laboral, focando na proteção do trabalhador e no cumprimento dos preceitos legais estabelecidos pelo Ministério do Trabalho e Emprego (MTE).
          </p>

          <h2 className="abnt-h1">2. Identificação da Atividade</h2>
          <p className="abnt-text">
            Durante a análise do registro visual, foi identificada a seguinte atividade operacional: <strong>{result.atividadeIdentificada}</strong>. A atividade foi classificada com grau de risco <strong>{result.grauDeRisco.toUpperCase()}</strong>.
          </p>

          <h2 className="abnt-h1">3. Metodologia de Análise</h2>
          <p className="abnt-text">
            A metodologia empregada baseia-se em inspeção visual digital assistida por modelos avançados de Inteligência Artificial e Visão Computacional, treinados especificamente em Engenharia de Segurança do Trabalho e no arcabouço das Normas Regulamentadoras brasileiras. O sistema processa evidências fotográficas para detectar a presença, ausência ou uso inadequado de proteções coletivas e individuais.
          </p>

          <h2 className="abnt-h1">4. Análise dos Equipamentos de Proteção Individual (EPIs)</h2>
          <p className="abnt-text">
            Em conformidade com a NR-06, procedeu-se à verificação dos dispositivos de proteção. Os resultados estão detalhados na tabela abaixo:
          </p>
          <table className="abnt-table">
            <thead>
              <tr>
                <th style={{ width: '30%' }}>EPI Avaliado</th>
                <th style={{ width: '20%', textAlign: 'center' }}>Status</th>
                <th style={{ width: '50%' }}>Observações de Conformidade</th>
              </tr>
            </thead>
            <tbody>
              {result.episAvaliados.map((item, idx) => (
                <tr key={idx}>
                  <td><strong>{item.item}</strong></td>
                  <td style={{ textAlign: 'center', fontWeight: 'bold' }}>{getStatusText(item.status)}</td>
                  <td>{item.observacao || 'Dispositivo de acordo com as especificações técnicas.'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="abnt-footer"></div>
        </div>

        {/* --- PAGE 3: RISCOS E CONFORMIDADE --- */}
        <div className="abnt-page">
          <h2 className="abnt-h1">5. Avaliação de Riscos Ocupacionais</h2>
          <p className="abnt-text">
            A análise do cenário aponta a exposição a riscos que podem comprometer a integridade física do colaborador. O nível de criticidade foi determinado pela combinação da probabilidade de ocorrência e severidade de possíveis danos, resultando em risco: <strong>{result.grauDeRisco}</strong>.
          </p>

          <h2 className="abnt-h1">6. Não Conformidades Identificadas</h2>
          <p className="abnt-text">
            Foram observados os seguintes desvios em relação aos procedimentos de segurança e normas vigentes:
          </p>
          <ul className="abnt-list">
            {result.naoConformidadesEncontradas.length > 0 ? result.naoConformidadesEncontradas.map((nc, i) => (
              <li key={i} style={{ marginBottom: '8px' }}>• {nc}</li>
            )) : <li>• Nenhuma não conformidade visual detectada na amostragem.</li>}
          </ul>

          <h2 className="abnt-h1">7. Embasamento Legal (NRs)</h2>
          <p className="abnt-text">
            Este laudo fundamenta-se tecnicamente nos seguintes dispositivos legais da Portaria nº 3.214/1978 e atualizações posteriores:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginLeft: '1.25cm', marginBottom: '0.5cm' }}>
            {result.embasamentoLegal.map((nr, i) => (
              <div key={i} style={{ fontSize: '11pt', fontWeight: 'bold' }}>- {nr}</div>
            ))}
          </div>

          <h2 className="abnt-h1">8. Recomendações Técnicas</h2>
          <p className="abnt-text">
            Para a regularização da atividade e mitigação dos riscos encontrados, recomenda-se a adoção imediata das seguintes medidas corretivas e preventivas:
          </p>
          <ol className="abnt-list" style={{ listStyleType: 'decimal' }}>
            {result.recomendacoesTecnicas.map((rec, i) => (
              <li key={i} style={{ marginBottom: '10px' }}>{rec}</li>
            ))}
          </ol>
          <div className="abnt-footer"></div>
        </div>

        {/* --- PAGE 4: CONCLUSÃO E REGISTRO --- */}
        <div className="abnt-page">
          <h2 className="abnt-h1">9. Conclusão Técnica</h2>
          <p className="abnt-text italic" style={{ borderLeft: '3px solid #000', paddingLeft: '1cm', backgroundColor: '#f9f9f9', padding: '15px' }}>
            "{result.conclusaoTecnica}"
          </p>

          <h2 className="abnt-h1">10. Registro Fotográfico</h2>
          <div style={{ textAlign: 'center', margin: '1cm 0' }}>
            <div style={{ border: '1px solid #000', padding: '5px', display: 'inline-block' }}>
              <img src={image} alt="Evidência" style={{ maxHeight: '12cm', maxWidth: '100%' }} />
            </div>
            <p style={{ fontSize: '10pt', fontStyle: 'italic', marginTop: '10px' }}>
              Figura 1: Evidência técnica utilizada para a presente inspeção digital.
            </p>
          </div>

          <h2 className="abnt-h1">11. Identificação do Responsável Técnico</h2>
          <div className="signature-block">
            <div className="line"></div>
            <p style={{ fontWeight: 'bold', fontSize: '12pt', marginBottom: '0' }}>DEPARTAMENTO TÉCNICO - SAFETYGUARD AI</p>
            <p style={{ fontSize: '10pt', color: '#666' }}>Especialista em Engenharia de Segurança do Trabalho</p>
            <p style={{ fontSize: '10pt', marginTop: '1cm' }}>Data da Emissão: {today}</p>
          </div>

          <p style={{ fontSize: '8pt', color: '#999', marginTop: '2cm', textAlign: 'justify' }}>
            AVISO LEGAL: Este relatório é um parecer técnico preliminar emitido por sistema de inteligência artificial especializada. As conclusões aqui contidas referem-se exclusivamente ao instante capturado na imagem enviada. Recomenda-se a validação em campo por profissional legalmente habilitado (Engenheiro ou Técnico de Segurança).
          </p>
          <div className="abnt-footer"></div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisView;
