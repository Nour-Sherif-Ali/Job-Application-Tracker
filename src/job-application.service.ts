import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { JobApplication, JobStatus } from './job-application';

@Injectable({
  providedIn: 'root'
})
export class JobApplicationService {
  private applicationsSubject = new BehaviorSubject<JobApplication[]>([]);
  private readonly STORAGE_KEY = 'job-applications';

  constructor() {
    this.loadApplications();
  }

  getApplications(): Observable<JobApplication[]> {
    return this.applicationsSubject.asObservable();
  }

  getApplicationById(id: string): JobApplication | undefined {
    return this.applicationsSubject.value.find(app => app.id === id);
  }

  addApplication(application: Omit<JobApplication, 'id' | 'createdAt' | 'updatedAt'>): void {
    const newApplication: JobApplication = {
      ...application,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const currentApplications = this.applicationsSubject.value;
    const updatedApplications = [...currentApplications, newApplication];
    
    this.applicationsSubject.next(updatedApplications);
    this.saveApplications();
  }

  updateApplication(id: string, updates: Partial<JobApplication>): void {
    const currentApplications = this.applicationsSubject.value;
    const index = currentApplications.findIndex(app => app.id === id);
    
    if (index !== -1) {
      const updatedApplication = {
        ...currentApplications[index],
        ...updates,
        updatedAt: new Date()
      };
      
      const updatedApplications = [...currentApplications];
      updatedApplications[index] = updatedApplication;
      
      this.applicationsSubject.next(updatedApplications);
      this.saveApplications();
    }
  }

  deleteApplication(id: string): void {
    const currentApplications = this.applicationsSubject.value;
    const updatedApplications = currentApplications.filter(app => app.id !== id);
    
    this.applicationsSubject.next(updatedApplications);
    this.saveApplications();
  }

  exportApplications(): string {
    const applications = this.applicationsSubject.value;
    return JSON.stringify(applications, null, 2);
  }

  importApplications(jsonData: string): void {
    try {
      const applications: JobApplication[] = JSON.parse(jsonData);
      
      // Validate the imported data
      if (Array.isArray(applications)) {
        const validApplications = applications.filter(app => 
          app.id && app.companyName && app.jobTitle && app.status
        );
        
        this.applicationsSubject.next(validApplications);
        this.saveApplications();
      } else {
        throw new Error('Invalid data format');
      }
    } catch (error) {
      console.error('Error importing applications:', error);
      throw error;
    }
  }

  private loadApplications(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const applications = JSON.parse(stored);
        // Convert date strings back to Date objects
        const processedApplications = applications.map((app: any) => ({
          ...app,
          applicationDate: new Date(app.applicationDate),
          createdAt: new Date(app.createdAt),
          updatedAt: new Date(app.updatedAt),
          followUpDate: app.followUpDate ? new Date(app.followUpDate) : undefined,
          interviewDate: app.interviewDate ? new Date(app.interviewDate) : undefined
        }));
        this.applicationsSubject.next(processedApplications);
      } else {
        // Load sample data if no data exists
        this.loadSampleData();
      }
    } catch (error) {
      console.error('Error loading applications:', error);
      this.loadSampleData();
    }
  }

  private saveApplications(): void {
    try {
      const applications = this.applicationsSubject.value;
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(applications));
    } catch (error) {
      console.error('Error saving applications:', error);
    }
  }

  private loadSampleData(): void {
    const sampleApplications: JobApplication[] = [
      {
        id: '1',
        companyName: 'Google',
        jobTitle: 'Senior Software Engineer',
        status: JobStatus.INTERVIEWING,
        applicationDate: new Date(2024, 0, 15),
        location: 'Mountain View, CA',
        salary: '$150,000 - $200,000',
        priority: 'high',
        notes: 'Great company culture. Interview scheduled for next week.',
        contactPerson: 'John Smith',
        jobUrl: 'https://careers.google.com',
        tags: ['JavaScript', 'React', 'Node.js'],
        createdAt: new Date(2024, 0, 15),
        updatedAt: new Date(2024, 0, 15)
      },
      {
        id: '2',
        companyName: 'Microsoft',
        jobTitle: 'Frontend Developer',
        status: JobStatus.APPLIED,
        applicationDate: new Date(2024, 0, 10),
        location: 'Seattle, WA',
        salary: '$120,000 - $160,000',
        priority: 'medium',
        notes: 'Applied through LinkedIn. Waiting for response.',
        tags: ['TypeScript', 'Angular', 'Azure'],
        createdAt: new Date(2024, 0, 10),
        updatedAt: new Date(2024, 0, 10)
      },
      {
        id: '3',
        companyName: 'Meta',
        jobTitle: 'Full Stack Developer',
        status: JobStatus.OFFER,
        applicationDate: new Date(2024, 0, 5),
        location: 'Menlo Park, CA',
        salary: '$140,000 - $180,000',
        priority: 'high',
        notes: 'Received offer! Need to respond by end of week.',
        contactPerson: 'Sarah Johnson',
        tags: ['React', 'GraphQL', 'Python'],
        createdAt: new Date(2024, 0, 5),
        updatedAt: new Date(2024, 0, 18)
      }
    ];

    this.applicationsSubject.next(sampleApplications);
    this.saveApplications();
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}