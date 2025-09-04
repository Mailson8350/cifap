export interface News {
  id: number;
  title: string;
  content: string;
  imageUrl: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  category?: string;
  authorName?: string;
  summary?: string;
}

export interface Event {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  location: string;
  imageUrl: string;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  organizerName?: string;
  registrationUrl?: string;
  status?: 'upcoming' | 'ongoing' | 'finished';
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Course {
  id: number;
  name: string;
  code: string;
  description: string;
  department: string;
  duration: string;
  degree: string;
  active: boolean;
  imageUrl: string;
  applicationCount?: number;
  coordinator?: string;
  requirements?: string[];
}

export interface Application {
  id: number;
  applicationCode: string;
  fullName: string;
  email: string;
  phone: string;
  courseId: number;
  courseName: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  updatedAt: string;
  documents: {
    id: number;
    type: string;
    url: string;
  }[];
  comments?: string;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
  status: 'new' | 'read' | 'replied';
}

export interface DashboardStats {
  totalApplications: number;
  pendingApplications: number;
  approvedApplications: number;
  rejectedApplications: number;
  totalEvents: number;
  upcomingEvents: number;
  totalCourses: number;
  activeCourses: number;
  totalNews: number;
}

export interface RecentApplication {
  id: number;
  applicationCode: string;
  fullName: string;
  courseName: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
} 