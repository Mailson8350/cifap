import { Application } from '../../lib/api/applicationService';
import { Course } from '../../lib/api/courseService';

interface PDFGeneratorProps {
  applications: Application[];
  courses: Course[];
  type: 'list' | 'course' | 'level';
  filters?: {
    status?: string;
    course?: string;
    level?: string;
    date?: string;
  };
}

const PDFGenerator = ({ applications, courses, type, filters }: PDFGeneratorProps) => {
  // Funções auxiliares para formatação
  const getStatusText = (status: string) => {
    switch (status) {
      case 'aprovada':
        return 'Aprovada';
      case 'rejeitada':
        return 'Rejeitada';
      case 'em_analise':
        return 'Em Análise';
      case 'pendente':
        return 'Pendente';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'aprovada':
        return { r: 39, g: 174, b: 96 }; // Verde
      case 'rejeitada':
        return { r: 231, g: 76, b: 60 }; // Vermelho
      case 'em_analise':
        return { r: 52, g: 152, b: 219 }; // Azul
      case 'pendente':
        return { r: 243, g: 156, b: 18 }; // Amarelo
      default:
        return { r: 0, g: 0, b: 0 }; // Preto
    }
  };

  const generatePDF = async () => {
    try {
      const { jsPDF } = await import('jspdf');
      const doc = new jsPDF();
      
      // Configurações da página
      const pageWidth = doc.internal.pageSize.width;
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);
      
      // Cabeçalho
      doc.setFillColor(41, 128, 185); // Azul
      doc.rect(0, 0, pageWidth, 40, 'F');
      
      // Título principal
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
             doc.text('LISTA SIMPLIFICADA DE CANDIDATURAS', pageWidth / 2, 25, { align: 'center' });
      
      // Informações da instituição
      doc.setFontSize(12);
      doc.text('Liceu Politécnico SOS de Guiné-Bissau', pageWidth / 2, 35, { align: 'center' });
      
      // Resetar cor do texto
      doc.setTextColor(0, 0, 0);
      
      // Informações do relatório
      let yPos = 55;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      
      // Data e hora
      const now = new Date();
      doc.text(`Data de Geração: ${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString('pt-BR')}`, margin, yPos);
      yPos += 6;
      
      // Informações do sistema
      doc.text(`Sistema: Gestão de Candidaturas - Liceu Politécnico SOS`, margin, yPos);
      yPos += 6;
             doc.text(`Versão: 1.0 | Relatório: Lista Simplificada de Candidaturas`, margin, yPos);
      yPos += 8;
      
      // Filtros aplicados
      if (filters && Object.values(filters).some(v => v && v !== 'ALL')) {
        doc.setFont('helvetica', 'bold');
        doc.text('Filtros Aplicados:', margin, yPos);
        yPos += 6;
        doc.setFont('helvetica', 'normal');
        
        if (filters.status && filters.status !== 'ALL') {
          doc.text(`• Status: ${filters.status}`, margin + 5, yPos);
          yPos += 5;
        }
        if (filters.course && filters.course !== 'ALL') {
          const course = courses.find(c => c.id === parseInt(filters.course!));
          doc.text(`• Curso: ${course?.nome || filters.course}`, margin + 5, yPos);
          yPos += 5;
        }
        if (filters.level && filters.level !== 'ALL') {
          doc.text(`• Nível: ${filters.level}`, margin + 5, yPos);
          yPos += 5;
        }
        if (filters.date && filters.date !== 'ALL') {
          doc.text(`• Período: ${filters.date}`, margin + 5, yPos);
          yPos += 5;
        }
        yPos += 5;
      }
      
      // Estatísticas
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.text('Resumo Estatístico:', margin, yPos);
      yPos += 8;
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text(`Total de Candidaturas: ${applications.length}`, margin, yPos);
      yPos += 6;
      
      const statusCounts = applications.reduce((acc, app) => {
        acc[app.status] = (acc[app.status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      // Estatísticas por status
      Object.entries(statusCounts).forEach(([status, count]) => {
        const statusText = getStatusText(status);
        const percentage = ((count / applications.length) * 100).toFixed(1);
        doc.text(`• ${statusText}: ${count} (${percentage}%)`, margin + 5, yPos);
        yPos += 5;
      });
      
      yPos += 5;
      
      // Estatísticas por curso
      const courseCounts = applications.reduce((acc, app) => {
        const courseName = app.curso_nome || 'Não especificado';
        acc[courseName] = (acc[courseName] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      if (Object.keys(courseCounts).length > 1) {
        doc.setFont('helvetica', 'bold');
        doc.text('Distribuição por Curso:', margin, yPos);
        yPos += 6;
        doc.setFont('helvetica', 'normal');
        
        Object.entries(courseCounts).forEach(([course, count]) => {
          const percentage = ((count / applications.length) * 100).toFixed(1);
          doc.text(`• ${course}: ${count} (${percentage}%)`, margin + 5, yPos);
          yPos += 5;
        });
        
        yPos += 5;
      }
      
      yPos += 5;
      
      // Tabela de candidaturas
      if (applications.length > 0) {
        // Cabeçalho da tabela
        doc.setFillColor(236, 240, 241); // Cinza claro
        doc.rect(margin, yPos - 5, contentWidth, 12, 'F');
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(0, 0, 0);
        
                 // Cabeçalhos das colunas
         const colWidths = [12, 60, 35, 30, 35];
         const headers = ['Nº', 'Nome Completo', 'Curso', 'Status', 'Data'];
        let xPos = margin;
        
        headers.forEach((header, index) => {
          doc.text(header, xPos + 2, yPos + 2);
          xPos += colWidths[index];
        });
        
        yPos += 15;
        
        // Linhas da tabela
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        
        applications.forEach((app, index) => {
          // Verificar se precisa de nova página
          if (yPos > 250) {
            doc.addPage();
            yPos = 20;
            
            // Repetir cabeçalho da tabela na nova página
            doc.setFillColor(236, 240, 241);
            doc.rect(margin, yPos - 5, contentWidth, 12, 'F');
            
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(10);
            xPos = margin;
            headers.forEach((header, headerIndex) => {
              doc.text(header, xPos + 2, yPos + 2);
              xPos += colWidths[headerIndex];
            });
            
            yPos += 15;
            doc.setFont('helvetica', 'normal');
            doc.setFontSize(9);
          }
          
          // Alternar cores das linhas
          if (index % 2 === 0) {
            doc.setFillColor(248, 249, 250);
            doc.rect(margin, yPos - 3, contentWidth, 10, 'F');
          }
          
          // Dados da linha
          xPos = margin;
          
          // Número
          doc.text((index + 1).toString(), xPos + 2, yPos + 2);
          xPos += colWidths[0];
          
                     // Nome (truncar se necessário)
           const nome = app.nome_candidato.length > 35 ? app.nome_candidato.substring(0, 32) + '...' : app.nome_candidato;
           doc.text(nome, xPos + 2, yPos + 2);
           xPos += colWidths[1];
           
           // Curso (truncar se necessário)
           const curso = (app.curso_nome || 'N/A').length > 20 ? (app.curso_nome || 'N/A').substring(0, 17) + '...' : (app.curso_nome || 'N/A');
           doc.text(curso, xPos + 2, yPos + 2);
           xPos += colWidths[2];
           
           // Status com cor
           const statusText = getStatusText(app.status);
           const statusColor = getStatusColor(app.status);
           doc.setTextColor(statusColor.r, statusColor.g, statusColor.b);
           doc.text(statusText, xPos + 2, yPos + 2);
           doc.setTextColor(0, 0, 0); // Resetar cor
           xPos += colWidths[3];
           
           // Data
           const data = new Date(app.data_candidatura).toLocaleDateString('pt-BR');
           doc.text(data, xPos + 2, yPos + 2);
          
          yPos += 12;
        });
      }
      
      // Informações adicionais na última página
      if (applications.length > 0) {
        const currentPage = doc.internal.getNumberOfPages();
        doc.setPage(currentPage);
        
        // Adicionar seção de informações adicionais
        yPos += 15;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.text('Informações Adicionais:', margin, yPos);
        yPos += 8;
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        
        // Data mais antiga e mais recente
        const dates = applications.map(app => new Date(app.data_candidatura)).sort((a, b) => a.getTime() - b.getTime());
        const oldestDate = dates[0];
        const newestDate = dates[dates.length - 1];
        
        doc.text(`• Período de candidaturas: ${oldestDate.toLocaleDateString('pt-BR')} a ${newestDate.toLocaleDateString('pt-BR')}`, margin, yPos);
        yPos += 5;
        
        // Candidatura mais recente
        const latestApp = applications.find(app => new Date(app.data_candidatura).getTime() === newestDate.getTime());
        if (latestApp) {
          doc.text(`• Última candidatura: ${latestApp.nome_candidato} (${newestDate.toLocaleDateString('pt-BR')})`, margin, yPos);
          yPos += 5;
        }
        
        // Candidatura mais antiga
        const oldestApp = applications.find(app => new Date(app.data_candidatura).getTime() === oldestDate.getTime());
        if (oldestApp) {
          doc.text(`• Primeira candidatura: ${oldestApp.nome_candidato} (${oldestDate.toLocaleDateString('pt-BR')})`, margin, yPos);
          yPos += 5;
        }
        
        // Informações sobre documentos
        const withDocuments = applications.filter(app => app.documento_cpf).length;
        doc.text(`• Candidaturas com documentos: ${withDocuments} de ${applications.length}`, margin, yPos);
        yPos += 5;
        
        // Informações sobre filtros aplicados
        if (filters && Object.values(filters).some(v => v && v !== 'ALL')) {
          yPos += 3;
          doc.setFont('helvetica', 'bold');
          doc.text('Filtros Aplicados neste Relatório:', margin, yPos);
          yPos += 5;
          doc.setFont('helvetica', 'normal');
          
          if (filters.status && filters.status !== 'ALL') {
            doc.text(`  - Status: ${filters.status}`, margin, yPos);
            yPos += 4;
          }
          if (filters.course && filters.course !== 'ALL') {
            const course = courses.find(c => c.id === parseInt(filters.course!));
            doc.text(`  - Curso: ${course?.nome || filters.course}`, margin, yPos);
            yPos += 4;
          }
          if (filters.level && filters.level !== 'ALL') {
            doc.text(`  - Nível: ${filters.level}`, margin, yPos);
            yPos += 4;
          }
          if (filters.date && filters.date !== 'ALL') {
            doc.text(`  - Período: ${filters.date}`, margin, yPos);
            yPos += 4;
          }
        }
      }
      
      // Rodapé
      const totalPages = doc.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        
        // Linha do rodapé
        doc.setDrawColor(200, 200, 200);
        doc.line(margin, 280, pageWidth - margin, 280);
        
        // Informações do rodapé
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(`Página ${i} de ${totalPages}`, margin, 290);
        doc.text(`Gerado em ${now.toLocaleDateString('pt-BR')} às ${now.toLocaleTimeString('pt-BR')}`, pageWidth - margin, 290, { align: 'right' });
        doc.text(`Liceu Politécnico SOS - Sistema de Gestão`, pageWidth / 2, 290, { align: 'center' });
      }
      
             // Salvar o PDF
       const fileName = `lista_simplificada_${new Date().toISOString().split('T')[0]}.pdf`;
      doc.save(fileName);
      
    } catch (error) {
      console.error('Erro ao gerar PDF:', error);
      alert('Erro ao gerar PDF. Verifique se todas as dependências estão instaladas.');
    }
  };



  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <div>
                     <h3 className="text-xl font-bold text-gray-900">📋 Lista de Candidaturas</h3>
           <p className="text-sm text-gray-600 mt-1">
             Gere um relatório simplificado em formato de lista de presença
           </p>
        </div>
        <button
          onClick={generatePDF}
          className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 flex items-center gap-3 shadow-lg hover:shadow-xl"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
                     Gerar Lista Simplificada
        </button>
      </div>
      
      {/* Preview do relatório */}
      <div className="bg-gray-50 rounded-lg p-4 mb-6">
        <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Preview do Relatório
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
          <div className="bg-white p-3 rounded border">
            <div className="font-medium text-gray-900">📊 Estatísticas</div>
            <div className="text-gray-600 mt-1">
              <div>• Total: {applications.length} candidaturas</div>
              {Object.entries(applications.reduce((acc, app) => {
                acc[app.status] = (acc[app.status] || 0) + 1;
                return acc;
              }, {} as Record<string, number>)).map(([status, count]) => {
                const percentage = ((count / applications.length) * 100).toFixed(1);
                return <div key={status}>• {getStatusText(status)}: {count} ({percentage}%)</div>;
              })}
            </div>
          </div>
          
          <div className="bg-white p-3 rounded border">
            <div className="font-medium text-gray-900">📋 Informações</div>
                         <div className="text-gray-600 mt-1">
               <div>• Layout simplificado</div>
               <div>• Percentuais por status</div>
               <div>• Distribuição por curso</div>
               <div>• Informações adicionais</div>
             </div>
          </div>
          
          <div className="bg-white p-3 rounded border">
            <div className="font-medium text-gray-900">🎨 Design</div>
            <div className="text-gray-600 mt-1">
              <div>• Cabeçalho institucional</div>
              <div>• Linhas alternadas</div>
              <div>• Status coloridos</div>
              <div>• Rodapé profissional</div>
            </div>
          </div>
          
          <div className="bg-white p-3 rounded border">
            <div className="font-medium text-gray-900">📈 Análise</div>
            <div className="text-gray-600 mt-1">
              <div>• Período de candidaturas</div>
              <div>• Primeira/última candidatura</div>
              <div>• Contagem de documentos</div>
              <div>• Filtros aplicados</div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
        <div>
          <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Informações do Relatório
          </h4>
          <ul className="space-y-2 text-gray-600">
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
              Total de candidaturas: <strong>{applications.length}</strong>
            </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                             Formato: <strong>Lista Simplificada</strong>
            </li>
                         <li className="flex items-center gap-2">
               <span className="w-2 h-2 bg-purple-600 rounded-full"></span>
               Colunas: <strong>5 colunas</strong>
             </li>
            <li className="flex items-center gap-2">
              <span className="w-2 h-2 bg-orange-600 rounded-full"></span>
              Análise: <strong>Detalhada</strong>
            </li>
          </ul>
        </div>
        
        <div>
          <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.207A1 1 0 013 6.5V4z" />
            </svg>
            Filtros Aplicados
          </h4>
          <ul className="space-y-2 text-gray-600">
            {filters?.status && filters.status !== 'ALL' && (
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-red-600 rounded-full"></span>
                Status: <strong>{filters.status}</strong>
              </li>
            )}
            {filters?.course && filters.course !== 'ALL' && (
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                Curso: <strong>{courses.find(c => c.id === parseInt(filters.course!))?.nome || filters.course}</strong>
              </li>
            )}
            {filters?.level && filters.level !== 'ALL' && (
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-600 rounded-full"></span>
                Nível: <strong>{filters.level}</strong>
              </li>
            )}
            {filters?.date && filters.date !== 'ALL' && (
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-purple-600 rounded-full"></span>
                Período: <strong>{filters.date}</strong>
              </li>
            )}
            {(!filters || Object.values(filters).every(v => !v || v === 'ALL')) && (
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-gray-600 rounded-full"></span>
                <em>Nenhum filtro aplicado</em>
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PDFGenerator; 