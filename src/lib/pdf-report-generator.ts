/**
 * PDF Report Generator for Instituto Felicidade para Todos
 * Premium psychosocial risk management reports with full branding
 */

import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { COPSOQ_FACTORS, CopsoqFactor, getCopsoqRiskLevel } from './copsoq-data';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

// ============================================
// BRAND COLORS (Instituto Felicidade para Todos)
// ============================================
const BRAND_COLORS = {
  // Main colorful palette from the sunflower logo
  magenta: [218, 37, 125] as [number, number, number],    // #DA257D
  cyan: [0, 174, 219] as [number, number, number],        // #00AEDB
  yellow: [255, 198, 0] as [number, number, number],      // #FFC600
  orange: [255, 143, 28] as [number, number, number],     // #FF8F1C
  lime: [165, 207, 57] as [number, number, number],       // #A5CF39
  green: [0, 166, 81] as [number, number, number],        // #00A651
  // Neutral
  darkGray: [51, 51, 51] as [number, number, number],
  mediumGray: [128, 128, 128] as [number, number, number],
  lightGray: [245, 245, 245] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
};

// Risk level colors
const RISK_COLORS = {
  low: [34, 197, 94] as [number, number, number],         // Green
  moderate: [234, 179, 8] as [number, number, number],    // Yellow
  high: [249, 115, 22] as [number, number, number],       // Orange
  critical: [239, 68, 68] as [number, number, number],    // Red
};

// ============================================
// TYPES
// ============================================
interface ReportData {
  totalResponses: number;
  overallRiskMetrics: Array<{
    factor: CopsoqFactor;
    avgScore: number;
    riskLevel: ReturnType<typeof getCopsoqRiskLevel>;
    respondents: number;
  }>;
  riskDistribution: Record<string, number>;
  criticalAreas: Array<{
    factor: string;
    shortName: string;
    score: number;
    level: ReturnType<typeof getCopsoqRiskLevel>;
    affected: number;
  }>;
  aggregatedBySchool: Array<{ id: string; name: string; responses: number; avgRisk: number }>;
  aggregatedByClass: Array<{ id: string; name: string; responses: number; avgRisk: number }>;
  lastUpdated: string;
  schoolFilter?: string;
  classFilter?: string;
}

interface PDFGeneratorOptions {
  includeRecommendations?: boolean;
  includeDetailedFactors?: boolean;
  includeGroupComparison?: boolean;
}

// ============================================
// HELPER FUNCTIONS
// ============================================
const drawColorfulHeader = (
  doc: jsPDF,
  y: number,
  width: number
): number => {
  const colors = [
    BRAND_COLORS.magenta,
    BRAND_COLORS.orange,
    BRAND_COLORS.yellow,
    BRAND_COLORS.lime,
    BRAND_COLORS.green,
    BRAND_COLORS.cyan,
  ];
  
  const stripeWidth = width / colors.length;
  
  colors.forEach((color, i) => {
    doc.setFillColor(...color);
    doc.rect(i * stripeWidth, y, stripeWidth + 1, 4, 'F');
  });
  
  return y + 4;
};

const drawLogo = async (doc: jsPDF, x: number, y: number, width: number): Promise<void> => {
  // Create a simplified sunflower logo representation
  const centerX = x + width / 2;
  const centerY = y + 20;
  const radius = 12;
  
  // Draw petals (colorful drops)
  const petalColors = [
    BRAND_COLORS.magenta,
    BRAND_COLORS.orange,
    BRAND_COLORS.yellow,
    BRAND_COLORS.lime,
    BRAND_COLORS.green,
    BRAND_COLORS.cyan,
    BRAND_COLORS.magenta,
    BRAND_COLORS.cyan,
  ];
  
  petalColors.forEach((color, i) => {
    const angle = (i * Math.PI * 2) / petalColors.length - Math.PI / 2;
    const petalX = centerX + Math.cos(angle) * radius;
    const petalY = centerY + Math.sin(angle) * radius;
    
    doc.setFillColor(...color);
    doc.ellipse(petalX, petalY, 4, 6, 'F');
  });
  
  // Draw center (yellow/orange gradient effect)
  doc.setFillColor(...BRAND_COLORS.yellow);
  doc.circle(centerX, centerY, 8, 'F');
  doc.setFillColor(...BRAND_COLORS.orange);
  doc.circle(centerX, centerY, 5, 'F');
};

const getRiskColorRGB = (level: string): [number, number, number] => {
  switch (level) {
    case 'low': return RISK_COLORS.low;
    case 'moderate': return RISK_COLORS.moderate;
    case 'high': return RISK_COLORS.high;
    case 'critical': return RISK_COLORS.critical;
    default: return BRAND_COLORS.mediumGray;
  }
};

// ============================================
// MAIN PDF GENERATOR
// ============================================
export const generatePsychosocialReport = async (
  data: ReportData,
  options: PDFGeneratorOptions = {}
): Promise<Blob> => {
  const {
    includeRecommendations = true,
    includeDetailedFactors = true,
    includeGroupComparison = true,
  } = options;

  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  let currentY = 0;

  // ========== COVER PAGE ==========
  
  // Colorful header stripe
  currentY = drawColorfulHeader(doc, 0, pageWidth);
  
  // Logo area
  await drawLogo(doc, margin, currentY + 10, contentWidth);
  currentY += 60;
  
  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...BRAND_COLORS.magenta);
  doc.text('Instituto', pageWidth / 2, currentY, { align: 'center' });
  
  doc.setFontSize(28);
  doc.setTextColor(...BRAND_COLORS.cyan);
  doc.text('FELICIDADE', pageWidth / 2, currentY + 10, { align: 'center' });
  
  doc.setFontSize(10);
  doc.setTextColor(...BRAND_COLORS.darkGray);
  doc.text('PARA TODOS', pageWidth / 2, currentY + 18, { align: 'center' });
  
  currentY += 40;
  
  // Report title
  doc.setFillColor(...BRAND_COLORS.lightGray);
  doc.roundedRect(margin, currentY, contentWidth, 40, 3, 3, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...BRAND_COLORS.darkGray);
  doc.text('RELATÓRIO DE GESTÃO', pageWidth / 2, currentY + 15, { align: 'center' });
  doc.text('PSICOSSOCIAL', pageWidth / 2, currentY + 25, { align: 'center' });
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(...BRAND_COLORS.mediumGray);
  doc.text('Avaliação COPSOQ II - Copenhagen Psychosocial Questionnaire', pageWidth / 2, currentY + 34, { align: 'center' });
  
  currentY += 55;
  
  // Report metadata
  const reportDate = format(new Date(), "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
  const dataDate = format(new Date(data.lastUpdated), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
  
  doc.setFillColor(...BRAND_COLORS.cyan);
  doc.rect(margin, currentY, 4, 35, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...BRAND_COLORS.darkGray);
  doc.text('Data do Relatório:', margin + 10, currentY + 8);
  doc.setFont('helvetica', 'normal');
  doc.text(reportDate, margin + 50, currentY + 8);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Última Atualização:', margin + 10, currentY + 16);
  doc.setFont('helvetica', 'normal');
  doc.text(dataDate, margin + 55, currentY + 16);
  
  doc.setFont('helvetica', 'bold');
  doc.text('Total de Avaliações:', margin + 10, currentY + 24);
  doc.setFont('helvetica', 'normal');
  doc.text(data.totalResponses.toString(), margin + 55, currentY + 24);
  
  if (data.schoolFilter && data.schoolFilter !== 'all') {
    doc.setFont('helvetica', 'bold');
    doc.text('Escola:', margin + 10, currentY + 32);
    doc.setFont('helvetica', 'normal');
    doc.text(data.schoolFilter, margin + 30, currentY + 32);
  }
  
  currentY += 50;
  
  // Key highlights box
  doc.setFillColor(...(data.criticalAreas.length > 0 ? RISK_COLORS.critical : RISK_COLORS.low));
  doc.roundedRect(margin, currentY, contentWidth, 30, 3, 3, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(...BRAND_COLORS.white);
  
  if (data.criticalAreas.length > 0) {
    doc.text('⚠ ATENÇÃO: ' + data.criticalAreas.length + ' FATOR(ES) EM NÍVEL CRÍTICO', pageWidth / 2, currentY + 12, { align: 'center' });
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(data.criticalAreas.map(a => a.shortName).join(', '), pageWidth / 2, currentY + 22, { align: 'center' });
  } else {
    doc.text('✓ TODOS OS FATORES EM NÍVEIS ACEITÁVEIS', pageWidth / 2, currentY + 18, { align: 'center' });
  }
  
  // Footer with contact info
  const footerY = pageHeight - 30;
  doc.setDrawColor(...BRAND_COLORS.lightGray);
  doc.line(margin, footerY, pageWidth - margin, footerY);
  
  doc.setFontSize(8);
  doc.setTextColor(...BRAND_COLORS.mediumGray);
  doc.setFont('helvetica', 'normal');
  doc.text('Impact HUB Brasília - SGAN 601, Lote H Edifício Íon, Ala Amarela | Asa Norte, Brasília/DF', pageWidth / 2, footerY + 8, { align: 'center' });
  doc.text('Tel: (61) 3550-8779 | www.felicidadeparatodos.com.br | @felicidadeparatodosbr', pageWidth / 2, footerY + 14, { align: 'center' });
  doc.setFontSize(7);
  doc.text('© 2025 - Instituto Felicidade para Todos. Todos os direitos reservados.', pageWidth / 2, footerY + 20, { align: 'center' });

  // ========== PAGE 2: EXECUTIVE SUMMARY ==========
  doc.addPage();
  currentY = 0;
  
  // Header
  currentY = drawColorfulHeader(doc, 0, pageWidth);
  currentY += 15;
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...BRAND_COLORS.darkGray);
  doc.text('Sumário Executivo', margin, currentY);
  currentY += 12;
  
  // Risk Distribution Section
  doc.setFillColor(...BRAND_COLORS.lightGray);
  doc.roundedRect(margin, currentY, contentWidth, 50, 3, 3, 'F');
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Distribuição de Risco dos Colaboradores', margin + 5, currentY + 10);
  
  // Risk distribution bars
  const total = Object.values(data.riskDistribution).reduce((a, b) => a + b, 0);
  const levels = [
    { key: 'low', label: 'Baixo', color: RISK_COLORS.low },
    { key: 'moderate', label: 'Moderado', color: RISK_COLORS.moderate },
    { key: 'high', label: 'Elevado', color: RISK_COLORS.high },
    { key: 'critical', label: 'Crítico', color: RISK_COLORS.critical },
  ];
  
  const barX = margin + 5;
  const barY = currentY + 20;
  const barHeight = 12;
  const barMaxWidth = contentWidth - 80;
  
  levels.forEach((level, i) => {
    const count = data.riskDistribution[level.key] || 0;
    const percent = total > 0 ? (count / total) * 100 : 0;
    const barWidth = (percent / 100) * barMaxWidth;
    
    // Label
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...BRAND_COLORS.darkGray);
    doc.text(level.label, margin + 5, barY + 5 + (i * 8));
    
    // Bar background
    doc.setFillColor(230, 230, 230);
    doc.rect(margin + 35, barY + (i * 8), barMaxWidth, 6, 'F');
    
    // Bar fill
    if (barWidth > 0) {
      doc.setFillColor(...level.color);
      doc.rect(margin + 35, barY + (i * 8), barWidth, 6, 'F');
    }
    
    // Percentage
    doc.text(`${count} (${percent.toFixed(1)}%)`, margin + 40 + barMaxWidth, barY + 5 + (i * 8));
  });
  
  currentY += 60;
  
  // Factor Risk Overview
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Visão Geral por Fator de Risco', margin, currentY);
  currentY += 8;
  
  // Table header
  doc.setFillColor(...BRAND_COLORS.cyan);
  doc.rect(margin, currentY, contentWidth, 8, 'F');
  
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...BRAND_COLORS.white);
  doc.text('Fator', margin + 5, currentY + 5.5);
  doc.text('Score Médio', margin + 80, currentY + 5.5);
  doc.text('Nível', margin + 115, currentY + 5.5);
  doc.text('Respondentes', margin + 145, currentY + 5.5);
  
  currentY += 8;
  
  // Table rows
  data.overallRiskMetrics.forEach((metric, i) => {
    const factor = COPSOQ_FACTORS[metric.factor];
    const bgColor = i % 2 === 0 ? BRAND_COLORS.white : BRAND_COLORS.lightGray;
    
    doc.setFillColor(...bgColor);
    doc.rect(margin, currentY, contentWidth, 8, 'F');
    
    // Risk indicator
    doc.setFillColor(...getRiskColorRGB(metric.riskLevel.level));
    doc.rect(margin, currentY, 3, 8, 'F');
    
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...BRAND_COLORS.darkGray);
    doc.text(factor.shortName, margin + 5, currentY + 5.5);
    doc.text(metric.avgScore.toFixed(2), margin + 80, currentY + 5.5);
    
    // Risk badge
    const riskColor = getRiskColorRGB(metric.riskLevel.level);
    doc.setFillColor(...riskColor);
    doc.roundedRect(margin + 110, currentY + 1.5, 25, 5, 1, 1, 'F');
    doc.setFontSize(7);
    doc.setTextColor(...BRAND_COLORS.white);
    doc.text(metric.riskLevel.label, margin + 122.5, currentY + 5, { align: 'center' });
    
    doc.setTextColor(...BRAND_COLORS.darkGray);
    doc.setFontSize(9);
    doc.text(metric.respondents.toString(), margin + 155, currentY + 5.5);
    
    currentY += 8;
  });
  
  currentY += 15;
  
  // Interpretation Guide
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Guia de Interpretação', margin, currentY);
  currentY += 6;
  
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(...BRAND_COLORS.mediumGray);
  
  const interpretations = [
    { level: 'Baixo (≤2.0)', desc: 'Ambiente saudável. Manter monitoramento preventivo.', color: RISK_COLORS.low },
    { level: 'Moderado (2.1-3.0)', desc: 'Atenção necessária. Implementar melhorias pontuais.', color: RISK_COLORS.moderate },
    { level: 'Elevado (3.1-4.0)', desc: 'Intervenção recomendada. Priorizar ações corretivas.', color: RISK_COLORS.high },
    { level: 'Crítico (>4.0)', desc: 'Urgente! Implementar programa intensivo imediatamente.', color: RISK_COLORS.critical },
  ];
  
  interpretations.forEach((int, i) => {
    doc.setFillColor(...int.color);
    doc.circle(margin + 3, currentY + 1, 2, 'F');
    doc.setTextColor(...BRAND_COLORS.darkGray);
    doc.setFont('helvetica', 'bold');
    doc.text(int.level + ':', margin + 8, currentY + 2.5);
    doc.setFont('helvetica', 'normal');
    doc.text(int.desc, margin + 45, currentY + 2.5);
    currentY += 7;
  });

  // ========== PAGE 3: RECOMMENDATIONS ==========
  if (includeRecommendations) {
    doc.addPage();
    currentY = 0;
    
    currentY = drawColorfulHeader(doc, 0, pageWidth);
    currentY += 15;
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...BRAND_COLORS.darkGray);
    doc.text('Recomendações de Intervenção', margin, currentY);
    currentY += 12;
    
    // Generate recommendations based on critical areas
    const recommendations = generateRecommendations(data.criticalAreas, data.overallRiskMetrics);
    
    recommendations.forEach((rec, i) => {
      // Check if we need a new page
      if (currentY > pageHeight - 50) {
        doc.addPage();
        currentY = drawColorfulHeader(doc, 0, pageWidth);
        currentY += 15;
      }
      
      // Priority indicator
      const priorityColors: Record<string, [number, number, number]> = {
        'Alta': RISK_COLORS.critical,
        'Média': RISK_COLORS.high,
        'Baixa': RISK_COLORS.low,
      };
      
      doc.setFillColor(...(priorityColors[rec.priority] || BRAND_COLORS.cyan));
      doc.roundedRect(margin, currentY, contentWidth, 35, 3, 3, 'F');
      doc.setFillColor(...BRAND_COLORS.white);
      doc.roundedRect(margin + 3, currentY + 3, contentWidth - 6, 29, 2, 2, 'F');
      
      // Priority badge
      doc.setFillColor(...(priorityColors[rec.priority] || BRAND_COLORS.cyan));
      doc.roundedRect(pageWidth - margin - 25, currentY + 6, 22, 6, 1, 1, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(...BRAND_COLORS.white);
      doc.text(rec.priority, pageWidth - margin - 14, currentY + 10.5, { align: 'center' });
      
      // Title
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(...BRAND_COLORS.darkGray);
      doc.text(`${i + 1}. ${rec.title}`, margin + 8, currentY + 12);
      
      // Description
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...BRAND_COLORS.mediumGray);
      const lines = doc.splitTextToSize(rec.description, contentWidth - 20);
      doc.text(lines, margin + 8, currentY + 20);
      
      currentY += 42;
    });
    
    // Action items section
    currentY += 10;
    if (currentY < pageHeight - 80) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(...BRAND_COLORS.darkGray);
      doc.text('Próximos Passos Sugeridos', margin, currentY);
      currentY += 8;
      
      const actionItems = [
        'Agendar reunião com equipe de gestão para apresentar resultados',
        'Definir grupos focais para aprofundamento qualitativo',
        'Estabelecer indicadores de acompanhamento',
        'Criar cronograma de reavaliação (sugestão: 3-6 meses)',
        'Comunicar resultados e plano de ação aos colaboradores',
      ];
      
      actionItems.forEach((item, i) => {
        doc.setFillColor(...BRAND_COLORS.cyan);
        doc.circle(margin + 3, currentY + 1, 2, 'F');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(...BRAND_COLORS.darkGray);
        doc.text(item, margin + 10, currentY + 2.5);
        currentY += 8;
      });
    }
  }

  // ========== PAGE 4: DETAILED FACTOR ANALYSIS ==========
  if (includeDetailedFactors) {
    doc.addPage();
    currentY = 0;
    
    currentY = drawColorfulHeader(doc, 0, pageWidth);
    currentY += 15;
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(...BRAND_COLORS.darkGray);
    doc.text('Análise Detalhada por Fator', margin, currentY);
    currentY += 12;
    
    data.overallRiskMetrics.forEach((metric, i) => {
      // Check if we need a new page
      if (currentY > pageHeight - 60) {
        doc.addPage();
        currentY = drawColorfulHeader(doc, 0, pageWidth);
        currentY += 15;
      }
      
      const factor = COPSOQ_FACTORS[metric.factor];
      const riskColor = getRiskColorRGB(metric.riskLevel.level);
      
      // Factor card
      doc.setFillColor(...BRAND_COLORS.lightGray);
      doc.roundedRect(margin, currentY, contentWidth, 40, 3, 3, 'F');
      
      // Left border color
      doc.setFillColor(...riskColor);
      doc.rect(margin, currentY, 4, 40, 'F');
      
      // Factor name
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(...BRAND_COLORS.darkGray);
      doc.text(factor.name, margin + 10, currentY + 8);
      
      // Score and badge
      doc.setFontSize(14);
      doc.text(metric.avgScore.toFixed(2), pageWidth - margin - 35, currentY + 10);
      
      doc.setFillColor(...riskColor);
      doc.roundedRect(pageWidth - margin - 28, currentY + 14, 25, 6, 1, 1, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7);
      doc.setTextColor(...BRAND_COLORS.white);
      doc.text(metric.riskLevel.label, pageWidth - margin - 15.5, currentY + 18.5, { align: 'center' });
      
      // Interpretation
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(...BRAND_COLORS.mediumGray);
      const interpretation = factor.interpretation[metric.riskLevel.level === 'critical' ? 'high' : metric.riskLevel.level];
      const intLines = doc.splitTextToSize(interpretation, contentWidth - 60);
      doc.text(intLines, margin + 10, currentY + 18);
      
      // Alpha Cronbach
      doc.setFontSize(7);
      doc.text(`Confiabilidade (α): ${factor.alphaChronbach.toFixed(3)} | Respondentes: ${metric.respondents}`, margin + 10, currentY + 36);
      
      currentY += 48;
    });
  }

  // ========== FINAL PAGE: FOOTER ==========
  // Add footer to all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    
    // Page number
    doc.setFontSize(8);
    doc.setTextColor(...BRAND_COLORS.mediumGray);
    doc.text(`Página ${i} de ${totalPages}`, pageWidth / 2, pageHeight - 8, { align: 'center' });
    
    // Bottom colorful stripe (except cover)
    if (i > 1) {
      drawColorfulHeader(doc, pageHeight - 4, pageWidth);
    }
  }

  // Return as blob
  return doc.output('blob');
};

// ============================================
// RECOMMENDATION GENERATOR
// ============================================
const generateRecommendations = (
  criticalAreas: ReportData['criticalAreas'],
  metrics: ReportData['overallRiskMetrics']
) => {
  const recommendations: Array<{ title: string; description: string; priority: string }> = [];
  
  // Check each factor and add specific recommendations
  const factorRecommendations: Record<string, { title: string; description: string }> = {
    health: {
      title: 'Programa de Saúde Mental e Prevenção ao Burnout',
      description: 'Implementar programa estruturado de apoio psicológico, incluindo: sessões de mindfulness, pausas ativas, canal de escuta ativa, e capacitação de líderes para identificar sinais de esgotamento. Considerar parcerias com profissionais de saúde mental.'
    },
    demands: {
      title: 'Gestão Inteligente de Carga de Trabalho',
      description: 'Revisar a distribuição de tarefas e metas. Implementar metodologias ágeis para melhor gestão de demandas, estabelecer limites claros para horas extras, e promover equilíbrio entre vida pessoal e profissional através de políticas de flexibilidade.'
    },
    leadership: {
      title: 'Desenvolvimento de Liderança Positiva',
      description: 'Criar programa de formação continuada para lideranças focado em: feedback construtivo, comunicação assertiva, reconhecimento, e gestão de conflitos. Implementar avaliação 360° e mentoria para gestores.'
    },
    community: {
      title: 'Fortalecimento do Clima Organizacional',
      description: 'Promover atividades de integração e team building regulares. Criar espaços de convivência, estabelecer rituais de celebração de conquistas, e desenvolver programas de voluntariado corporativo para fortalecer vínculos.'
    },
    insecurity: {
      title: 'Comunicação Transparente e Segurança Psicológica',
      description: 'Estabelecer canais claros de comunicação sobre estabilidade e perspectivas organizacionais. Realizar reuniões periódicas de alinhamento, criar planos de desenvolvimento de carreira, e garantir feedback regular sobre desempenho.'
    },
    influence: {
      title: 'Empoderamento e Autonomia',
      description: 'Ampliar participação dos colaboradores em decisões que afetam seu trabalho. Criar comitês consultivos, implementar programas de sugestões, e delegar responsabilidades com suporte adequado.'
    },
    satisfaction: {
      title: 'Programa de Engajamento e Satisfação',
      description: 'Desenvolver pesquisas de pulso regulares para monitoramento contínuo. Criar programa de reconhecimento, revisar políticas de benefícios, e estabelecer diálogo aberto sobre expectativas e realizações.'
    }
  };
  
  // High priority: critical areas
  criticalAreas.forEach(area => {
    const factorKey = Object.entries(COPSOQ_FACTORS).find(([k, v]) => v.shortName === area.shortName)?.[0];
    if (factorKey && factorRecommendations[factorKey]) {
      recommendations.push({
        ...factorRecommendations[factorKey],
        priority: 'Alta'
      });
    }
  });
  
  // Medium priority: high risk but not critical
  metrics
    .filter(m => m.riskLevel.level === 'high' && !criticalAreas.some(a => a.shortName === COPSOQ_FACTORS[m.factor].shortName))
    .forEach(metric => {
      if (factorRecommendations[metric.factor]) {
        recommendations.push({
          ...factorRecommendations[metric.factor],
          priority: 'Média'
        });
      }
    });
  
  // If no critical/high risk, add preventive recommendation
  if (recommendations.length === 0) {
    recommendations.push({
      title: 'Manutenção Preventiva e Melhoria Contínua',
      description: 'Os indicadores estão em níveis saudáveis. Manter práticas atuais e implementar monitoramento contínuo através de check-ins regulares. Considerar programas de reconhecimento para manter a motivação e engajamento.',
      priority: 'Baixa'
    });
  }
  
  return recommendations.slice(0, 6); // Max 6 recommendations
};

// ============================================
// EXPORT FUNCTION FOR COMPONENT USE
// ============================================
export const downloadPsychosocialReport = async (
  data: ReportData,
  options?: PDFGeneratorOptions
): Promise<void> => {
  try {
    const blob = await generatePsychosocialReport(data, options);
    
    // Create download link
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio-gestao-psicossocial-${format(new Date(), 'yyyy-MM-dd')}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
};
