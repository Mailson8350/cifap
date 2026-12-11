import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  Eye, 
  Trash2, 
  Search, 
  CheckCircle, 
  AlertCircle, 
  Calendar, 
  User, 
  Archive,
  MessageSquare,
  RefreshCw,
  Filter,
  Download,
  MoreVertical,
  PhoneCall
} from 'lucide-react';
import { contactService, ContactMessage } from '../../lib/api/contactService';
import { emailService, EmailResponse } from '../../lib/api/emailService';
import jsPDF from 'jspdf';

const ContactPage = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMessage, setSelectedMessage] = useState<ContactMessage | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [stats, setStats] = useState({
    total: 0,
    unread: 0,
    read: 0,
    responded: 0,
    archived: 0,
    today: 0
  });
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [emailForm, setEmailForm] = useState({
    subject: '',
    message: ''
  });
  const [emailLoading, setEmailLoading] = useState(false);
  const [emailResponses, setEmailResponses] = useState<EmailResponse[]>([]);
  const [showResponsesModal, setShowResponsesModal] = useState(false);
  const [sortField, setSortField] = useState<'status' | 'name' | 'email' | 'subject' | 'date'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [mobileActionsOpenId, setMobileActionsOpenId] = useState<number | null>(null);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      const [messagesData, statsData] = await Promise.all([
        contactService.getContactMessages(),
        contactService.getContactStats()
      ]);
      setMessages(messagesData);
      setStats(statsData);
    } catch (error) {
      console.error('Erro ao carregar mensagens:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleWhatsApp = (message: ContactMessage) => {
    const rawPhone = message.phone || '';
    const sanitized = rawPhone.replace(/\D/g, '');

    if (!sanitized) {
      alert('Este contacto não forneceu um número de telefone/WhatsApp válido.');
      return;
    }

    const greeting = `Olá ${message.name.trim() || 'tudo bem'}, recebemos a sua mensagem sobre "${message.subject}". Podemos ajudar?`;
    const encodedMessage = encodeURIComponent(greeting);
    const whatsappUrl = `https://wa.me/${sanitized}?text=${encodedMessage}`;

    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDeleteMessage = async (id: number) => {
    if (window.confirm('Tem certeza que deseja eliminar esta mensagem?')) {
      try {
        setActionLoading(id);
        await contactService.deleteContactMessage(id);
        setMessages(messages.filter(msg => msg.id !== id));
        await fetchMessages(); // Recarregar estatísticas
      } catch (error) {
        console.error('Erro ao eliminar mensagem:', error);
        alert('Erro ao eliminar mensagem');
      } finally {
        setActionLoading(null);
      }
    }
  };

  const handleViewMessage = async (message: ContactMessage) => {
    setSelectedMessage(message);
    setShowModal(true);
    
    // Marcar como lida automaticamente se ainda não foi lida
    if (message.status === 'novo') {
      try {
        await contactService.markAsRead(message.id);
        setMessages(messages.map(msg => 
          msg.id === message.id ? { ...msg, status: 'lido' as const } : msg
        ));
        setSelectedMessage({ ...message, status: 'lido' });
      } catch (error) {
        console.error('Erro ao marcar como lida:', error);
      }
    }
  };

  const handleStatusChange = async (id: number, newStatus: 'lido' | 'respondido' | 'arquivado') => {
    try {
      setActionLoading(id);
      
      switch (newStatus) {
        case 'lido':
          await contactService.markAsRead(id);
          break;
        case 'respondido':
          await contactService.markAsResponded(id);
          break;
        case 'arquivado':
          await contactService.archiveMessage(id);
          break;
      }
      
      setMessages(messages.map(msg => 
        msg.id === id ? { ...msg, status: newStatus } : msg
      ));
      
      if (selectedMessage?.id === id) {
        setSelectedMessage({ ...selectedMessage, status: newStatus });
      }
      
      await fetchMessages(); // Recarregar estatísticas
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      alert('Erro ao atualizar status');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredMessages = messages.filter(message => {
    const matchesSearch = 
      message.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      message.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      message.subject.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || message.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  }).sort((a, b) => {
    const dir = sortDirection === 'asc' ? 1 : -1;

    if (sortField === 'date') {
      const dateA = new Date(a.created_at).getTime();
      const dateB = new Date(b.created_at).getTime();
      // Unread sempre primeiro quando datas iguais
      if (dateA === dateB) {
        if (a.status === 'novo' && b.status !== 'novo') return -1;
        if (b.status === 'novo' && a.status !== 'novo') return 1;
      }
      return (dateA - dateB) * dir;
    }

    if (sortField === 'status') {
      const priority = (status: string) => {
        if (status === 'novo') return 0;
        if (status === 'lido') return 1;
        if (status === 'respondido') return 2;
        if (status === 'arquivado') return 3;
        return 4;
      };
      return (priority(a.status) - priority(b.status)) * dir;
    }

    const getField = (m: ContactMessage) => {
      if (sortField === 'name') return m.name.toLowerCase();
      if (sortField === 'email') return m.email.toLowerCase();
      if (sortField === 'subject') return m.subject.toLowerCase();
      return '';
    };

    const fieldA = getField(a);
    const fieldB = getField(b);

    if (fieldA < fieldB) return -1 * dir;
    if (fieldA > fieldB) return 1 * dir;
    return 0;
  });

  const handleSort = (field: 'status' | 'name' | 'email' | 'subject' | 'date') => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection(field === 'date' ? 'desc' : 'asc');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'novo':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      case 'lido':
        return <CheckCircle className="w-4 h-4 text-blue-600" />;
      case 'respondido':
        return <MessageSquare className="w-4 h-4 text-green-600" />;
      case 'arquivado':
        return <Archive className="w-4 h-4 text-gray-600" />;
      default:
        return <AlertCircle className="w-4 h-4 text-red-600" />;
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'novo':
        return 'Não lida';
      case 'lido':
        return 'Lida';
      case 'respondido':
        return 'Respondida';
      case 'arquivado':
        return 'Arquivada';
      default:
        return 'Não lida';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'novo':
        return 'bg-red-100 text-red-800';
      case 'lido':
        return 'bg-blue-100 text-blue-800';
      case 'respondido':
        return 'bg-green-100 text-green-800';
      case 'arquivado':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-red-100 text-red-800';
    }
  };

  const handleSendEmail = async () => {
    if (!selectedMessage) return;
    
    if (!emailForm.subject.trim() || !emailForm.message.trim()) {
      alert('Por favor, preencha o assunto e a mensagem');
      return;
    }
    
    try {
      setEmailLoading(true);
      
      const result = await emailService.sendContactResponse({
        contact_id: selectedMessage.id,
        subject: emailForm.subject,
        message: emailForm.message
      });
      
      if (result.success) {
        alert('Email enviado com sucesso!');
        setShowEmailModal(false);
        setEmailForm({ subject: '', message: '' });
        
        // Atualizar status da mensagem para 'respondido'
        setMessages(messages.map(msg => 
          msg.id === selectedMessage.id ? { ...msg, status: 'respondido' as const } : msg
        ));
        
        if (selectedMessage) {
          setSelectedMessage({ ...selectedMessage, status: 'respondido' });
        }
        
        await fetchMessages(); // Recarregar estatísticas
      } else {
        alert(`Erro ao enviar email: ${result.message}`);
      }
    } catch (error) {
      console.error('Erro ao enviar email:', error);
      alert('Erro ao enviar email');
    } finally {
      setEmailLoading(false);
    }
  };

  const handleViewEmailResponses = async (contactId: number) => {
    try {
      const response = await emailService.getEmailResponses(contactId);
      setEmailResponses(response.responses);
      setShowResponsesModal(true);
    } catch (error) {
      console.error('Erro ao carregar respostas de email:', error);
      alert('Erro ao carregar respostas de email');
    }
  };

  const handleOpenEmailModal = (message: ContactMessage) => {
    setSelectedMessage(message);
    setEmailForm({
      subject: `Re: ${message.subject}`,
      message: ''
    });
    setShowEmailModal(true);
  };

  const exportToPDF = async () => {
    // Importar jspdf-autotable dinamicamente
    try {
      await import('jspdf-autotable');
    } catch (error) {
      console.error('Erro ao importar jspdf-autotable:', error);
      alert('Erro ao carregar biblioteca de PDF');
      return;
    }
    
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    // Cabeçalho institucional sem imagem
    doc.setFillColor(41, 128, 185); // Azul institucional
    doc.rect(0, 0, pageWidth, 40, 'F');
    // Título centralizado em branco
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.text('Relatório de Mensagens de Contacto', pageWidth / 2, 18, { align: 'center' });
    // Nome da instituição logo abaixo
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(13);
    doc.text('Liceu Politécnico SOS da Guiné-Bissau', pageWidth / 2, 30, { align: 'center' });
    // Data à direita
    doc.setFontSize(10);
    const currentDate = new Date().toLocaleDateString('pt-PT');
    doc.text(`Data: ${currentDate}`, pageWidth - margin, 15, { align: 'right' });
    doc.setTextColor(0, 0, 0);
    // Espaço após cabeçalho
    let yPos = 48;
    // --- Estatísticas ---
    // Caixa de estatísticas
    doc.setFillColor(236, 240, 241); // Cinza claro
    doc.rect(margin, yPos, pageWidth - 2 * margin, 40, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(41, 128, 185); // Azul institucional
    doc.text('Estatísticas', margin + 4, yPos + 10);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(0, 0, 0);
    doc.text(`Total de mensagens: ${stats.total}`, margin + 8, yPos + 18);
    doc.text(`Não lidas: ${stats.unread}`, margin + 8, yPos + 25);
    doc.text(`Lidas: ${stats.read}`, margin + 80, yPos + 18);
    doc.text(`Respondidas: ${stats.responded}`, margin + 80, yPos + 25);
    doc.text(`Arquivadas: ${stats.archived}`, margin + 160, yPos + 18);
    doc.text(`Recebidas hoje: ${stats.today}`, margin + 160, yPos + 25);
    yPos += 48;
    // --- Filtros ---
    if (searchTerm || statusFilter !== 'all') {
      doc.setFillColor(232, 240, 254); // Azul muito claro
      doc.rect(margin, yPos, pageWidth - 2 * margin, 18, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(12);
      doc.setTextColor(41, 128, 185);
      doc.text('Filtros aplicados:', margin + 4, yPos + 8);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(0, 0, 0);
      let filtroY = yPos + 15;
      if (searchTerm) {
        doc.text(`Pesquisa: "${searchTerm}"`, margin + 8, filtroY);
        filtroY += 6;
      }
      if (statusFilter !== 'all') {
        doc.text(`Estado: ${getStatusText(statusFilter)}`, margin + 8, filtroY);
        filtroY += 6;
      }
      yPos = filtroY + 2;
    } else {
      yPos += 10;
    }
    // --- Tabela de mensagens ---
    // Cabeçalho da tabela
    const colWidths = [15, 35, 45, 40, 25, 25];
    const headers = ['ID', 'Nome completo', 'E-mail', 'Assunto', 'Estado', 'Data'];
    let xPos = margin;
    let tableY = yPos + 4;
    doc.setFillColor(41, 128, 185); // Azul institucional
    doc.rect(margin, tableY, pageWidth - 2 * margin, 10, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    headers.forEach((header, i) => {
      doc.text(header, xPos + 2, tableY + 7);
      xPos += colWidths[i];
    });
    doc.setTextColor(0, 0, 0);
    let rowY = tableY + 12;
    filteredMessages.forEach((msg, idx) => {
      // Se faltar espaço para a linha, quebra de página
      if (rowY + 10 > 260) {
        doc.addPage();
        rowY = 20;
        // Repetir cabeçalho
        xPos = margin;
        doc.setFillColor(41, 128, 185);
        doc.rect(margin, rowY, pageWidth - 2 * margin, 10, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(255, 255, 255);
        headers.forEach((header, i) => {
          doc.text(header, xPos + 2, rowY + 7);
          xPos += colWidths[i];
        });
        doc.setTextColor(0, 0, 0);
        rowY += 12;
      }
      // Linhas alternadas
      if (idx % 2 === 0) {
        doc.setFillColor(236, 240, 241); // Cinza claro
        doc.rect(margin, rowY - 7, pageWidth - 2 * margin, 10, 'F');
      }
      xPos = margin;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      // ID
      doc.text(msg.id.toString(), xPos + 2, rowY);
      xPos += colWidths[0];
      // Nome (truncar)
      const nome = msg.name.length > 18 ? msg.name.substring(0, 15) + '...' : msg.name;
      doc.text(nome, xPos + 2, rowY);
      xPos += colWidths[1];
      // Email (truncar)
      const email = msg.email.length > 22 ? msg.email.substring(0, 19) + '...' : msg.email;
      doc.text(email, xPos + 2, rowY);
      xPos += colWidths[2];
      // Assunto (truncar)
      const assunto = msg.subject.length > 18 ? msg.subject.substring(0, 15) + '...' : msg.subject;
      doc.text(assunto, xPos + 2, rowY);
      xPos += colWidths[3];
      // Status colorido
      let statusColor = [41, 128, 185]; // Azul padrão
      if (msg.status === 'novo') statusColor = [231, 76, 60]; // Vermelho
      if (msg.status === 'lido') statusColor = [52, 152, 219]; // Azul claro
      if (msg.status === 'respondido') statusColor = [39, 174, 96]; // Verde
      if (msg.status === 'arquivado') statusColor = [127, 140, 141]; // Cinza
      doc.setTextColor(...statusColor);
      doc.text(getStatusText(msg.status), xPos + 2, rowY);
      doc.setTextColor(0, 0, 0);
      xPos += colWidths[4];
      // Data
      doc.text(new Date(msg.created_at).toLocaleDateString('pt-PT'), xPos + 2, rowY);
      rowY += 10;
    });
    yPos = rowY + 2;
    
    // --- Detalhes das Mensagens ---
    if (filteredMessages.length > 0) {
      let detailY = yPos + 10;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13);
      doc.setTextColor(41, 128, 185);
      doc.text('Detalhes das Mensagens', margin, detailY);
      detailY += 6;
      filteredMessages.forEach((msg, index) => {
        // Calcular altura estimada da caixa
        const messageLines = doc.splitTextToSize(msg.message, pageWidth - 2 * margin - 18);
        const caixaAltura = 38 + messageLines.length * 4 + 10; // 38 base + linhas da mensagem + espaço extra
        // Se faltar espaço para a caixa inteira, quebra de página
        if (detailY + caixaAltura > 270) {
          doc.addPage();
          detailY = 20;
        }
        // Caixa de fundo suave
        doc.setFillColor(232, 240, 254); // Azul muito claro
        doc.roundedRect(margin, detailY, pageWidth - 2 * margin, caixaAltura - 10, 3, 3, 'F');
        let y = detailY + 7;
        // Título
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(41, 128, 185);
        doc.text(`Mensagem ${msg.id} - ${msg.name}`, margin + 4, y);
        y += 6;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.text('E-mail:', margin + 4, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(0, 0, 0);
        doc.text(msg.email, margin + 22, y);
        y += 5;
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(41, 128, 185);
        doc.text('Assunto:', margin + 4, y);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(0, 0, 0);
        doc.text(msg.subject, margin + 22, y);
        y += 5;
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(41, 128, 185);
        doc.text('Estado:', margin + 4, y);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(0, 0, 0);
        doc.text(getStatusText(msg.status), margin + 22, y);
        y += 5;
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(41, 128, 185);
        doc.text('Data de envio:', margin + 4, y);
        y += 5;
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(0, 0, 0);
        doc.text(new Date(msg.created_at).toLocaleString('pt-PT'), margin + 12, y);
        y += 6;
        // Mensagem
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(41, 128, 185);
        doc.text('Mensagem:', margin + 4, y);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(0, 0, 0);
        messageLines.forEach((line) => {
          y += 4;
          if (y > 250) {
            doc.addPage();
            y = 20;
          }
          doc.text(line, margin + 12, y);
        });
        // Separador visual entre mensagens
        detailY = y + 10;
        doc.setDrawColor(41, 128, 185);
        doc.setLineWidth(0.5);
        doc.line(margin, detailY - 4, pageWidth - margin, detailY - 4);
      });
    }
    
    // --- Rodapé em todas as páginas ---
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(80, 80, 80);
      // Paginação à esquerda
      doc.text(`Página ${i} de ${totalPages}`, margin, 290);
      // Nome da instituição centralizado
      doc.text('Liceu Politécnico SOS da Guiné-Bissau', pageWidth / 2, 290, { align: 'center' });
      // Data/hora à direita
      const dataHora = new Date().toLocaleString('pt-PT');
      doc.text(dataHora, pageWidth - margin, 290, { align: 'right' });
    }
    doc.setTextColor(0, 0, 0);
    
    // Salvar PDF
    const fileName = `contactos_${new Date().toISOString().split('T')[0]}.pdf`;
    doc.save(fileName);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Gestão de Contactos</h1>
            <p className="text-gray-600">Gerir mensagens de contacto recebidas através do site</p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={fetchMessages}
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Atualizar
            </button>
            <button
              onClick={() => exportToPDF().catch(console.error)}
              disabled={filteredMessages.length === 0}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Exportar PDF
            </button>
          </div>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <Mail className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-red-100 text-red-600">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Não Lidas</p>
              <p className="text-2xl font-bold text-gray-900">{stats.unread}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Lidas</p>
              <p className="text-2xl font-bold text-gray-900">{stats.read}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Respondidas</p>
              <p className="text-2xl font-bold text-gray-900">{stats.responded}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-gray-100 text-gray-600">
              <Archive className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Arquivadas</p>
              <p className="text-2xl font-bold text-gray-900">{stats.archived}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-orange-100 text-orange-600">
              <Calendar className="w-6 h-6" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Hoje</p>
              <p className="text-2xl font-bold text-gray-900">{stats.today}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros e Pesquisa */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Pesquisar por nome, email ou assunto..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex gap-4">
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-8 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
              >
                <option value="all">Todos os Status</option>
                <option value="novo">Não Lidas</option>
                <option value="lido">Lidas</option>
                <option value="respondido">Respondidas</option>
                <option value="arquivado">Arquivadas</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de Mensagens */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Mensagens de Contacto ({filteredMessages.length})
          </h2>
        </div>
        
        {loading ? (
          <div className="p-6 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-gray-600">A carregar mensagens...</p>
          </div>
        ) : filteredMessages.length === 0 ? (
          <div className="p-6 text-center">
            <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">Nenhuma mensagem encontrada</p>
          </div>
        ) : (
          <>
            {/* Lista mobile (sem scroll horizontal) */}
            <div className="md:hidden divide-y divide-gray-200">
              {filteredMessages.map((message) => (
                <div
                  key={message.id}
                  className={`p-4 space-y-3 ${message.status === 'novo' ? 'bg-blue-50' : 'bg-white'}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {getStatusIcon(message.status)}
                        <span
                          className={`px-2 py-0.5 text-xs font-medium rounded-full ${getStatusColor(
                            message.status
                          )}`}
                        >
                          {getStatusText(message.status)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-gray-400 flex-shrink-0" />
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {message.name}
                        </p>
                      </div>
                      <p className="text-xs text-gray-600 truncate">{message.email}</p>
                      {message.phone && (
                        <p className="text-xs text-gray-500 mt-0.5 truncate">
                          {message.phone}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0 text-right">
                      <span className="text-xs text-gray-500">
                        {new Date(message.created_at).toLocaleDateString('pt-PT')}
                      </span>
                      <span className="text-[11px] text-gray-400">
                        ID #{message.id}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setMobileActionsOpenId(prev =>
                            prev === message.id ? null : message.id
                          )
                        }
                        className="mt-1 inline-flex items-center justify-center p-1 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                        aria-label="Mais ações"
                      >
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-gray-700 uppercase mb-0.5">
                      Assunto
                    </p>
                    <p className="text-sm text-gray-900 line-clamp-2">
                      {message.subject}
                    </p>
                  </div>

                  {mobileActionsOpenId === message.id && (
                    <div className="mt-2 border-t border-gray-200 pt-2 flex flex-wrap items-center gap-2">
                      <button
                        onClick={() => {
                          handleViewMessage(message);
                          setMobileActionsOpenId(null);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-700 bg-blue-50 rounded-full"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Ver detalhes
                      </button>

                      {message.status === 'novo' && (
                        <button
                          onClick={async () => {
                            await handleStatusChange(message.id, 'lido');
                            setMobileActionsOpenId(null);
                          }}
                          disabled={actionLoading === message.id}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-700 bg-blue-50 rounded-full disabled:opacity-50"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          Marcar lida
                        </button>
                      )}

                      {message.status !== 'respondido' && (
                        <button
                          onClick={async () => {
                            await handleStatusChange(message.id, 'respondido');
                            setMobileActionsOpenId(null);
                          }}
                          disabled={actionLoading === message.id}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-green-700 bg-green-50 rounded-full disabled:opacity-50"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Respondida
                        </button>
                      )}

                      <button
                        onClick={() => {
                          handleWhatsApp(message);
                          setMobileActionsOpenId(null);
                        }}
                        disabled={!message.phone}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-green-700 bg-green-50 rounded-full disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <PhoneCall className="w-3.5 h-3.5" />
                        WhatsApp
                      </button>

                      <button
                        onClick={() => {
                          handleOpenEmailModal(message);
                          setMobileActionsOpenId(null);
                        }}
                        disabled={actionLoading === message.id}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-purple-700 bg-purple-50 rounded-full disabled:opacity-50"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        Email
                      </button>

                      <button
                        onClick={async () => {
                          await handleViewEmailResponses(message.id);
                          setMobileActionsOpenId(null);
                        }}
                        disabled={actionLoading === message.id}
                        className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-indigo-700 bg-indigo-50 rounded-full disabled:opacity-50"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Histórico
                      </button>

                      {message.status !== 'arquivado' && (
                        <button
                          onClick={async () => {
                            await handleStatusChange(message.id, 'arquivado');
                            setMobileActionsOpenId(null);
                          }}
                          disabled={actionLoading === message.id}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium text-gray-700 bg-gray-100 rounded-full disabled:opacity-50"
                        >
                          <Archive className="w-3.5 h-3.5" />
                          Arquivar
                        </button>
                      )}

                      <button
                        onClick={async () => {
                          await handleDeleteMessage(message.id);
                          setMobileActionsOpenId(null);
                        }}
                        disabled={actionLoading === message.id}
                        className="inline-flex items-center gap-1 ml-auto px-2 py-1 text-xs font-medium text-red-700 bg-red-50 rounded-full disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Eliminar
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Tabela desktop (sem scroll horizontal em telas grandes) */}
            <div className="hidden md:block">
              <table className="min-w-full table-fixed divide-y divide-gray-200">
              <thead className="bg-gray-50 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <button
                      type="button"
                      onClick={() => handleSort('status')}
                      className="inline-flex items-center gap-1 hover:text-gray-700"
                    >
                      Status
                      {sortField === 'status' && (
                        <span className="text-[10px]">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <button
                      type="button"
                      onClick={() => handleSort('name')}
                      className="inline-flex items-center gap-1 hover:text-gray-700"
                    >
                      Nome
                      {sortField === 'name' && (
                        <span className="text-[10px]">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <button
                      type="button"
                      onClick={() => handleSort('email')}
                      className="inline-flex items-center gap-1 hover:text-gray-700"
                    >
                      Email
                      {sortField === 'email' && (
                        <span className="text-[10px]">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <button
                      type="button"
                      onClick={() => handleSort('subject')}
                      className="inline-flex items-center gap-1 hover:text-gray-700"
                    >
                      Assunto
                      {sortField === 'subject' && (
                        <span className="text-[10px]">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <button
                      type="button"
                      onClick={() => handleSort('date')}
                      className="inline-flex items-center gap-1 hover:text-gray-700"
                    >
                      Data
                      {sortField === 'date' && (
                        <span className="text-[10px]">{sortDirection === 'asc' ? '↑' : '↓'}</span>
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredMessages.map((message) => (
                  <tr key={message.id} className={`hover:bg-gray-50 ${message.status === 'novo' ? 'bg-blue-50' : ''}`}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {getStatusIcon(message.status)}
                        <span className={`ml-2 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(message.status)}`}>
                          {getStatusText(message.status)}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <User className="w-4 h-4 text-gray-400 mr-2" />
                        <span className="text-sm font-medium text-gray-900">{message.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col text-sm text-gray-900">
                        <span>{message.email}</span>
                        {message.phone && (
                          <span className="text-xs text-gray-500 mt-1">{message.phone}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-gray-900 truncate max-w-xs block">
                        {message.subject}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-900">
                        {new Date(message.created_at).toLocaleDateString('pt-PT')}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="relative inline-block text-left">
                        <button
                          type="button"
                          onClick={() =>
                            setMobileActionsOpenId(prev =>
                              prev === message.id ? null : message.id
                            )
                          }
                          className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 focus:outline-none"
                          aria-label="Mais ações"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </button>

                        {mobileActionsOpenId === message.id && (
                          <div className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white border border-gray-200 z-20">
                            <div className="py-1 text-xs">
                              <button
                                onClick={() => {
                                  handleViewMessage(message);
                                  setMobileActionsOpenId(null);
                                }}
                                className="w-full px-3 py-2 flex items-center gap-2 text-left text-gray-700 hover:bg-gray-50"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Ver detalhes
                              </button>

                              {message.status === 'novo' && (
                                <button
                                  onClick={async () => {
                                    await handleStatusChange(message.id, 'lido');
                                    setMobileActionsOpenId(null);
                                  }}
                                  disabled={actionLoading === message.id}
                                  className="w-full px-3 py-2 flex items-center gap-2 text-left text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                                >
                                  <CheckCircle className="w-3.5 h-3.5" />
                                  Marcar como lida
                                </button>
                              )}

                              {message.status !== 'respondido' && (
                                <button
                                  onClick={async () => {
                                    await handleStatusChange(message.id, 'respondido');
                                    setMobileActionsOpenId(null);
                                  }}
                                  disabled={actionLoading === message.id}
                                  className="w-full px-3 py-2 flex items-center gap-2 text-left text-green-700 hover:bg-green-50 disabled:opacity-50"
                                >
                                  <MessageSquare className="w-3.5 h-3.5" />
                                  Marcar como respondida
                                </button>
                              )}

                              <button
                                onClick={() => {
                                  handleWhatsApp(message);
                                  setMobileActionsOpenId(null);
                                }}
                                disabled={!message.phone}
                                className="w-full px-3 py-2 flex items-center gap-2 text-left text-green-700 hover:bg-green-50 disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                <PhoneCall className="w-3.5 h-3.5" />
                                WhatsApp
                              </button>

                              {message.status !== 'arquivado' && (
                                <button
                                  onClick={async () => {
                                    await handleStatusChange(message.id, 'arquivado');
                                    setMobileActionsOpenId(null);
                                  }}
                                  disabled={actionLoading === message.id}
                                  className="w-full px-3 py-2 flex items-center gap-2 text-left text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                >
                                  <Archive className="w-3.5 h-3.5" />
                                  Arquivar
                                </button>
                              )}

                              <button
                                onClick={() => {
                                  handleOpenEmailModal(message);
                                  setMobileActionsOpenId(null);
                                }}
                                disabled={actionLoading === message.id}
                                className="w-full px-3 py-2 flex items-center gap-2 text-left text-purple-700 hover:bg-purple-50 disabled:opacity-50"
                              >
                                <Mail className="w-3.5 h-3.5" />
                                Responder por email
                              </button>

                              <button
                                onClick={async () => {
                                  await handleViewEmailResponses(message.id);
                                  setMobileActionsOpenId(null);
                                }}
                                disabled={actionLoading === message.id}
                                className="w-full px-3 py-2 flex items-center gap-2 text-left text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                Ver respostas de email
                              </button>

                              <button
                                onClick={async () => {
                                  await handleDeleteMessage(message.id);
                                  setMobileActionsOpenId(null);
                                }}
                                disabled={actionLoading === message.id}
                                className="w-full px-3 py-2 flex items-center gap-2 text-left text-red-700 hover:bg-red-50 disabled:opacity-50"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Eliminar
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>

      {/* Modal de Detalhes */}
      {showModal && selectedMessage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Detalhes da Mensagem</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="sr-only">Fechar</span>
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                  <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">{selectedMessage.name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">{selectedMessage.email}</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Telefone / WhatsApp</label>
                <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                  {selectedMessage.phone || 'Não fornecido'}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assunto</label>
                <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">{selectedMessage.subject}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data de Envio</label>
                <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">
                  {new Date(selectedMessage.created_at).toLocaleString('pt-PT')}
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <div className="flex items-center">
                  {getStatusIcon(selectedMessage.status)}
                  <span className={`ml-2 px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(selectedMessage.status)}`}>
                    {getStatusText(selectedMessage.status)}
                  </span>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mensagem</label>
                <div className="bg-gray-50 p-4 rounded max-h-60 overflow-y-auto">
                  <p className="text-sm text-gray-900 whitespace-pre-wrap">{selectedMessage.message}</p>
                </div>
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-200 flex justify-between">
              <div className="flex space-x-2">
                {selectedMessage.status === 'novo' && (
                  <button
                    onClick={() => handleStatusChange(selectedMessage.id, 'lido')}
                    disabled={actionLoading === selectedMessage.id}
                    className="px-4 py-2 text-sm font-medium text-blue-700 bg-blue-100 rounded-md hover:bg-blue-200 disabled:opacity-50"
                  >
                    Marcar como Lida
                  </button>
                )}
                
                {selectedMessage.status !== 'respondido' && (
                  <button
                    onClick={() => handleStatusChange(selectedMessage.id, 'respondido')}
                    disabled={actionLoading === selectedMessage.id}
                    className="px-4 py-2 text-sm font-medium text-green-700 bg-green-100 rounded-md hover:bg-green-200 disabled:opacity-50"
                  >
                    Marcar como Respondida
                  </button>
                )}
                
                {selectedMessage.status !== 'arquivado' && (
                  <button
                    onClick={() => handleStatusChange(selectedMessage.id, 'arquivado')}
                    disabled={actionLoading === selectedMessage.id}
                    className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 disabled:opacity-50"
                  >
                    Arquivar
                  </button>
                )}
              </div>
              
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Fechar
                </button>
                <button
                  onClick={() => handleWhatsApp(selectedMessage)}
                  disabled={!selectedMessage.phone}
                  className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Contatar via WhatsApp
                </button>
                <button
                  onClick={() => {
                    handleDeleteMessage(selectedMessage.id);
                    setShowModal(false);
                  }}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-md hover:bg-red-700"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Envio de Email */}
      {showEmailModal && selectedMessage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Enviar Resposta por Email</h3>
                <button
                  onClick={() => setShowEmailModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="sr-only">Fechar</span>
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Para</label>
                  <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">{selectedMessage.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome</label>
                  <p className="text-sm text-gray-900 bg-gray-50 p-2 rounded">{selectedMessage.name}</p>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assunto</label>
                <input
                  type="text"
                  value={emailForm.subject}
                  onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Assunto do email"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mensagem</label>
                <textarea
                  value={emailForm.message}
                  onChange={(e) => setEmailForm({ ...emailForm, message: e.target.value })}
                  rows={8}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Digite sua resposta..."
                />
              </div>
            </div>
            
            <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
              <button
                onClick={() => setShowEmailModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Cancelar
              </button>
              <button
                onClick={handleSendEmail}
                disabled={emailLoading}
                className="px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-md hover:bg-purple-700 disabled:opacity-50"
              >
                {emailLoading ? 'Enviando...' : 'Enviar Email'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Respostas de Email */}
      {showResponsesModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Histórico de Respostas de Email</h3>
                <button
                  onClick={() => setShowResponsesModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="sr-only">Fechar</span>
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            <div className="p-6">
              {emailResponses.length === 0 ? (
                <div className="text-center py-8">
                  <Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">Nenhuma resposta de email encontrada</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {emailResponses.map((response) => (
                    <div key={response.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-medium text-gray-900">{response.subject}</h4>
                          <p className="text-sm text-gray-600">
                            Enviado em: {new Date(response.sent_at).toLocaleString('pt-PT')}
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          {response.sent_successfully ? (
                            <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
                              Enviado
                            </span>
                          ) : (
                            <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
                              Erro
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="bg-gray-50 p-3 rounded text-sm text-gray-900 whitespace-pre-wrap">
                        {response.message}
                      </div>
                      
                      {response.error_message && (
                        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-800">
                          <strong>Erro:</strong> {response.error_message}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ContactPage; 