import api from './api';

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  created_at: string;
  status: 'novo' | 'lido' | 'respondido' | 'arquivado';
}

export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

class ContactService {
  /**
   * Enviar mensagem de contacto
   */
  async sendContactMessage(data: ContactFormData): Promise<{ message: string; id: number }> {
    try {
      // Converter para o formato esperado pelo backend
      const backendData = {
        nome: data.name,
        email: data.email,
        telefone: data.phone,
        assunto: data.subject,
        mensagem: data.message
      };
      
      const response = await api.post('/contatos', backendData);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro ao enviar mensagem');
    }
  }

  /**
   * Obter todas as mensagens de contacto (admin)
   */
  async getContactMessages(): Promise<ContactMessage[]> {
    try {
      const response = await api.get('/contatos');
      // Converter do formato do backend para o formato do frontend
      return response.data.map((msg: any) => ({
        id: msg.id,
        name: msg.nome,
        email: msg.email,
        phone: msg.telefone,
        subject: msg.assunto,
        message: msg.mensagem,
        created_at: msg.data_envio,
        status: msg.status
      }));
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro ao carregar mensagens');
    }
  }

  /**
   * Obter mensagem específica (admin)
   */
  async getContactMessage(id: number): Promise<ContactMessage> {
    try {
      const response = await api.get(`/contatos/${id}`);
      const msg = response.data;
      // Converter do formato do backend para o formato do frontend
      return {
        id: msg.id,
        name: msg.nome,
        email: msg.email,
        phone: msg.telefone,
        subject: msg.assunto,
        message: msg.mensagem,
        created_at: msg.data_envio,
        status: msg.status
      };
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro ao carregar mensagem');
    }
  }

  /**
   * Marcar mensagem como lida (admin)
   */
  async markAsRead(id: number): Promise<void> {
    try {
      await api.put(`/contatos/${id}/status`, { status: 'lido' });
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro ao marcar como lida');
    }
  }

  /**
   * Marcar mensagem como respondida (admin)
   */
  async markAsResponded(id: number): Promise<void> {
    try {
      await api.put(`/contatos/${id}/status`, { status: 'respondido' });
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro ao marcar como respondida');
    }
  }

  /**
   * Arquivar mensagem (admin)
   */
  async archiveMessage(id: number): Promise<void> {
    try {
      await api.put(`/contatos/${id}/status`, { status: 'arquivado' });
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro ao arquivar mensagem');
    }
  }

  /**
   * Excluir mensagem (admin)
   */
  async deleteContactMessage(id: number): Promise<void> {
    try {
      await api.delete(`/contatos/${id}`);
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro ao excluir mensagem');
    }
  }

  /**
   * Obter estatísticas de contactos (admin)
   */
  async getContactStats(): Promise<{
    total: number;
    unread: number;
    read: number;
    responded: number;
    archived: number;
    today: number;
  }> {
    try {
      const messages = await this.getContactMessages();
      const today = new Date().toDateString();
      
      return {
        total: messages.length,
        unread: messages.filter(m => m.status === 'novo').length,
        read: messages.filter(m => m.status === 'lido').length,
        responded: messages.filter(m => m.status === 'respondido').length,
        archived: messages.filter(m => m.status === 'arquivado').length,
        today: messages.filter(m => {
          const messageDate = new Date(m.created_at).toDateString();
          return today === messageDate;
        }).length
      };
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Erro ao carregar estatísticas');
    }
  }
}

export const contactService = new ContactService(); 