import { Application } from '../api/applicationService';

export type ListFormat = 'simple' | 'detailed' | 'complete' | 'grouped';

export interface FormatOptions {
  format: ListFormat;
  introText?: string;
  conclusionText?: string;
  groupByCourse?: boolean;
  sortAlphabetically?: boolean;
}

/**
 * Formata lista de candidatos aprovados em HTML para notícia
 */
export function formatApprovedList(
  applications: Application[],
  options: FormatOptions
): string {
  const {
    format,
    introText = '',
    conclusionText = '',
    groupByCourse = false,
    sortAlphabetically = true
  } = options;

  // Validar se há aplicações
  if (!applications || applications.length === 0) {
    return '<p style="color: #6b7280;">Nenhum candidato aprovado selecionado.</p>';
  }

  // Ordenar alfabeticamente se solicitado
  let sortedApps = [...applications];
  if (sortAlphabetically) {
    sortedApps.sort((a, b) => a.nome_candidato.localeCompare(b.nome_candidato));
  }

  let listContent = '';

  if (groupByCourse && format !== 'simple') {
    // Agrupar por curso
    const grouped = sortedApps.reduce((acc, app) => {
      const courseName = app.curso_nome || 'Curso não especificado';
      if (!acc[courseName]) {
        acc[courseName] = [];
      }
      acc[courseName].push(app);
      return acc;
    }, {} as Record<string, Application[]>);

    // Gerar lista agrupada
    listContent = Object.entries(grouped)
      .map(([courseName, apps]) => {
        const courseList = apps
          .map((app, index) => formatApplicationItem(app, format, index + 1))
          .join('\n');
        
        return `<h3 style="margin-top: 20px; margin-bottom: 10px; color: #1e3a8a; font-size: 1.2em;">${courseName}</h3>\n<ul style="list-style-type: none; padding-left: 0;">\n${courseList}\n</ul>`;
      })
      .join('\n');
  } else {
    // Lista simples
    const listItems = sortedApps
      .map((app, index) => formatApplicationItem(app, format, index + 1))
      .join('\n');
    
    listContent = `<ul style="list-style-type: none; padding-left: 0;">\n${listItems}\n</ul>`;
  }

  // Montar conteúdo completo
  let fullContent = '';

  if (introText) {
    fullContent += `<p style="margin-bottom: 20px; font-size: 1.1em; line-height: 1.6;">${introText}</p>\n\n`;
  }

  fullContent += listContent;

  if (conclusionText) {
    fullContent += `\n\n<p style="margin-top: 20px; font-size: 1.1em; line-height: 1.6;">${conclusionText}</p>`;
  }

  return fullContent;
}

/**
 * Formata um item individual da lista
 */
function formatApplicationItem(
  app: Application,
  format: ListFormat,
  index: number
): string {
  const name = app.nome_candidato;
  const course = app.curso_nome || 'Curso não especificado';
  const code = app.codigo_candidatura;

  switch (format) {
    case 'simple':
      return `  <li style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">${index}. ${name}</li>`;
    
    case 'detailed':
      return `  <li style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
    <strong>${index}. ${name}</strong><br>
    <span style="color: #6b7280; font-size: 0.9em;">${course}</span>
  </li>`;
    
    case 'complete':
      return `  <li style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
    <strong>${index}. ${name}</strong><br>
    <span style="color: #6b7280; font-size: 0.9em;">${course} - Código: ${code}</span>
  </li>`;
    
    case 'grouped':
      // Quando agrupado, o formato depende do formato base escolhido
      // Este caso não é usado diretamente, mas mantido para compatibilidade
      return `  <li style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
    <strong>${name}</strong>
  </li>`;
    
    default:
      return `  <li style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">${index}. ${name}</li>`;
  }
}

/**
 * Gera título sugerido para a notícia
 */
export function generateSuggestedTitle(applications: Application[]): string {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;
  const semester = currentMonth <= 6 ? '1º Semestre' : '2º Semestre';
  
  const courseCount = new Set(applications.map(app => app.curso_nome)).size;
  
  if (courseCount === 1) {
    const courseName = applications[0]?.curso_nome || 'Candidatos';
    return `Lista de Candidatos Aprovados - ${courseName} ${currentYear}/${semester}`;
  }
  
  return `Lista de Candidatos Aprovados - Processo Seletivo ${currentYear}/${semester}`;
}

