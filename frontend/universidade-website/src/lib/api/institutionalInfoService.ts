import api from './api';

export interface SupportContact {
  name: string;
  role: string;
  email?: string;
  phone?: string;
  availability?: string;
}

export interface InstitutionalInfo {
  id?: number;
  institution_name: string;
  institution_acronym: string;
  institution_subtitle: string;
  description?: string;
  history?: string;
  mission?: string;
  vision?: string;
  values: string[];
  contact: {
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    working_hours: string;
  };
  emails: {
    contact: string;
    admissions?: string;
    admin?: string;
  };
  social_media: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
  };
  support_contacts?: SupportContact[];
  statistics: {
    total_students: string;
    total_teachers: string;
    total_courses: string;
    approval_rate: string;
  };
  site_config: {
    title: string;
    description?: string;
    keywords?: string;
  };
  created_at?: string;
  updated_at?: string;
}

export interface UpdateInstitutionalInfoRequest {
  institution_name?: string;
  institution_acronym?: string;
  institution_subtitle?: string;
  description?: string;
  history?: string;
  mission?: string;
  vision?: string;
  values?: string[];
  contact?: {
    email?: string;
    phone?: string;
    address?: string;
    city?: string;
    country?: string;
    working_hours?: string;
  };
  emails?: {
    contact?: string;
    admissions?: string;
    admin?: string;
  };
  social_media?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
  };
  support_contacts?: SupportContact[];
  statistics?: {
    total_students?: string;
    total_teachers?: string;
    total_courses?: string;
    approval_rate?: string;
  };
  site_config?: {
    title?: string;
    description?: string;
    keywords?: string;
  };
}

class InstitutionalInfoService {
  /**
   * Obter informações institucionais completas
   */
  async getInstitutionalInfo(): Promise<InstitutionalInfo> {
    try {
      const response = await api.get('/institutional-info');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar informações institucionais:', error);
      throw error;
    }
  }

  /**
   * Obter informações institucionais públicas (sem dados sensíveis)
   */
  async getPublicInstitutionalInfo(): Promise<InstitutionalInfo> {
    try {
      const response = await api.get('/institutional-info/public');
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar informações institucionais públicas:', error);
      throw error;
    }
  }

  /**
   * Criar informações institucionais
   */
  async createInstitutionalInfo(data: UpdateInstitutionalInfoRequest): Promise<{ message: string; data: InstitutionalInfo }> {
    try {
      const response = await api.post('/institutional-info', data);
      return response.data;
    } catch (error) {
      console.error('Erro ao criar informações institucionais:', error);
      throw error;
    }
  }

  /**
   * Atualizar informações institucionais
   */
  async updateInstitutionalInfo(data: UpdateInstitutionalInfoRequest): Promise<{ message: string; data: InstitutionalInfo }> {
    try {
      const response = await api.put('/institutional-info', data);
      return response.data;
    } catch (error) {
      console.error('Erro ao atualizar informações institucionais:', error);
      throw error;
    }
  }

  /**
   * Deletar informações institucionais
   */
  async deleteInstitutionalInfo(): Promise<{ message: string }> {
    try {
      const response = await api.delete('/institutional-info');
      return response.data;
    } catch (error) {
      console.error('Erro ao deletar informações institucionais:', error);
      throw error;
    }
  }

  /**
   * Resetar informações institucionais para valores padrão
   */
  async resetInstitutionalInfo(): Promise<{ message: string; data: InstitutionalInfo }> {
    try {
      const response = await api.post('/institutional-info/reset');
      return response.data;
    } catch (error) {
      console.error('Erro ao resetar informações institucionais:', error);
      throw error;
    }
  }

  /**
   * Atualizar apenas informações básicas da instituição
   */
  async updateBasicInfo(name: string, acronym: string, subtitle: string): Promise<{ message: string; data: InstitutionalInfo }> {
    return this.updateInstitutionalInfo({
      institution_name: name,
      institution_acronym: acronym,
      institution_subtitle: subtitle
    });
  }

  /**
   * Atualizar informações de contacto
   */
  async updateContactInfo(contact: {
    email: string;
    phone: string;
    address: string;
    city: string;
    country: string;
    working_hours: string;
  }): Promise<{ message: string; data: InstitutionalInfo }> {
    return this.updateInstitutionalInfo({ contact });
  }

  /**
   * Atualizar redes sociais
   */
  async updateSocialMedia(socialMedia: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
  }): Promise<{ message: string; data: InstitutionalInfo }> {
    return this.updateInstitutionalInfo({ social_media: socialMedia });
  }

  /**
   * Atualizar estatísticas
   */
  async updateStatistics(statistics: {
    total_students: string;
    total_teachers: string;
    total_courses: string;
    approval_rate: string;
  }): Promise<{ message: string; data: InstitutionalInfo }> {
    return this.updateInstitutionalInfo({ statistics });
  }

  /**
   * Atualizar valores institucionais
   */
  async updateValues(values: string[]): Promise<{ message: string; data: InstitutionalInfo }> {
    return this.updateInstitutionalInfo({ values });
  }

  /**
   * Atualizar missão e visão
   */
  async updateMissionVision(mission: string, vision: string): Promise<{ message: string; data: InstitutionalInfo }> {
    return this.updateInstitutionalInfo({ mission, vision });
  }

  /**
   * Atualizar configurações do site
   */
  async updateSiteConfig(siteConfig: {
    title: string;
    description?: string;
    keywords?: string;
  }): Promise<{ message: string; data: InstitutionalInfo }> {
    return this.updateInstitutionalInfo({ site_config: siteConfig });
  }
}

export const institutionalInfoService = new InstitutionalInfoService();
export default institutionalInfoService; 