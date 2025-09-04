import api from './api';

export interface EmailResponse {
  id: number;
  contact_id: number;
  subject: string;
  message: string;
  sent_at: string;
  sent_successfully: boolean;
  error_message?: string;
}

export interface SendEmailRequest {
  contact_id: number;
  subject: string;
  message: string;
}

export interface EmailResponsesResponse {
  contact: any;
  responses: EmailResponse[];
}

export interface PaginatedEmailResponses {
  responses: EmailResponse[];
  pagination: {
    page: number;
    per_page: number;
    total: number;
    pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
}

class EmailService {
  /**
   * Envia resposta por email a uma mensagem de contacto
   */
  async sendContactResponse(data: SendEmailRequest): Promise<{ success: boolean; message: string; email_response_id: number }> {
    const response = await api.post('/email/send-response', data);
    return response.data;
  }

  /**
   * Testa a conexão com o servidor SMTP
   */
  async testConnection(): Promise<{ success: boolean; message?: string; error?: string }> {
    const response = await api.post('/email/test-connection');
    return response.data;
  }

  async getSettings(): Promise<{ smtp_server: string; smtp_port: number; sender_email?: string; sender_name?: string }> {
    const res = await api.get('/email/settings');
    return res.data;
  }

  async updateSettings(data: { smtp_server?: string; smtp_port?: number; sender_email?: string; sender_password?: string; sender_name?: string }): Promise<{ message: string; data: any }> {
    const res = await api.put('/email/settings', data);
    return res.data;
  }

  /**
   * Obtém todas as respostas de email para um contacto específico
   */
  async getEmailResponses(contactId: number): Promise<EmailResponsesResponse> {
    const response = await api.get(`/email/responses/${contactId}`);
    return response.data;
  }

  /**
   * Obtém todas as respostas de email com paginação
   */
  async getAllEmailResponses(page: number = 1, perPage: number = 20): Promise<PaginatedEmailResponses> {
    const response = await api.get('/email/responses', {
      params: { page, per_page: perPage }
    });
    return response.data;
  }

  /**
   * Elimina uma resposta de email
   */
  async deleteEmailResponse(responseId: number): Promise<{ message: string }> {
    const response = await api.delete(`/email/responses/${responseId}`);
    return response.data;
  }
}

export const emailService = new EmailService(); 