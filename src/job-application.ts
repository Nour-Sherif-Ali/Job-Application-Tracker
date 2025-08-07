export interface JobApplication {
  id: string;
  companyName: string;
  jobTitle: string;
  status: JobStatus;
  applicationDate: Date;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum JobStatus {
  APPLIED = 'Applied',
  INTERVIEWING = 'Interviewing',
  OFFER = 'Offer',
  REJECTED = 'Rejected'
}

export const JOB_STATUS_OPTIONS = [
  { value: JobStatus.APPLIED, label: 'Applied' },
  { value: JobStatus.INTERVIEWING, label: 'Interviewing' },
  { value: JobStatus.OFFER, label: 'Offer' },
  { value: JobStatus.REJECTED, label: 'Rejected' }
];


export interface JobApplication {
  id: string;
  companyName: string;
  jobTitle: string;
  status: JobStatus;
  applicationDate: Date;

  location?: string;
  salary?: string;
  priority?: 'low' | 'medium' | 'high';
  contactPerson?: string;
  jobUrl?: string;
  followUpDate?: Date;
  interviewDate?: Date;
  tags?: string[];
  createdAt: Date;
  updatedAt: Date;
}