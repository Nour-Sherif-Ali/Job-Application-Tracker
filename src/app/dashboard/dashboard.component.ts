import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable, Subject, combineLatest, of } from 'rxjs';
import { map, debounceTime, distinctUntilChanged, takeUntil, startWith } from 'rxjs/operators';
import { JobApplication, JobStatus } from '../../job-application';
import { JobApplicationService } from '../../job-application.service';
import { ViewChild, ElementRef } from '@angular/core';
import { NgModule } from '@angular/core';



interface DashboardStatistics {
  total: number;
  applied: number;
  interviewing: number;
  offers: number;
  rejected: number;
  successRate: number;
}

@Component({
  selector: 'app-dashboard',
  
  imports: [CommonModule, RouterModule, FormsModule, CommonModule,
    FormsModule,],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
    @ViewChild('fileInput') fileInput!: ElementRef<HTMLInputElement>;

  jobApplications$: Observable<JobApplication[]>;
  filteredApplications: JobApplication[] = [];
  statistics: DashboardStatistics | null = null;
  searchTerm: string = '';
  selectedStatuses: JobStatus[] = [];
  isLoading: boolean = true;

  statusOptions: JobStatus[] = [
    JobStatus.APPLIED,
    JobStatus.INTERVIEWING,
    JobStatus.OFFER,
    JobStatus.REJECTED
  ];

  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  constructor(private jobApplicationService: JobApplicationService) {
    this.jobApplications$ = this.jobApplicationService.getApplications();
    
    // Setup search with debouncing
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.filterApplications();
    });
  }

  ngOnInit(): void {
    // Subscribe to applications and update filtered list
    combineLatest([
      this.jobApplications$,
      of(this.searchTerm).pipe(startWith('')),
      of(this.selectedStatuses).pipe(startWith([]))
    ]).pipe(
      takeUntil(this.destroy$)
    ).subscribe(([applications]) => {
      this.isLoading = false;
      this.updateStatistics(applications);
      this.filterApplications();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  triggerFileInput() {
    this.fileInput.nativeElement.click();
  }
  trackByApplicationId(index: number, application: JobApplication): string {
    return application.id;
  }

  onSearch(): void {
    this.searchSubject.next(this.searchTerm);
  }

  toggleStatusFilter(status: JobStatus): void {
    const index = this.selectedStatuses.indexOf(status);
    if (index > -1) {
      this.selectedStatuses.splice(index, 1);
    } else {
      this.selectedStatuses.push(status);
    }
    this.filterApplications();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatuses = [];
    this.filterApplications();
  }

  getFilterButtonClass(status: JobStatus): string {
    const isSelected = this.selectedStatuses.includes(status);
    const baseClasses = 'transition-all duration-200 hover:shadow-md';
    
    if (isSelected) {
      switch (status) {
        case JobStatus.APPLIED:
          return `${baseClasses} bg-blue-100 text-blue-800 border-blue-200`;
        case JobStatus.INTERVIEWING:
          return `${baseClasses} bg-yellow-100 text-yellow-800 border-yellow-200`;
        case JobStatus.OFFER:
          return `${baseClasses} bg-green-100 text-green-800 border-green-200`;
        case JobStatus.REJECTED:
          return `${baseClasses} bg-red-100 text-red-800 border-red-200`;
        default:
          return `${baseClasses} bg-gray-100 text-gray-800 border-gray-200`;
      }
    }
    
    return `${baseClasses} bg-white text-gray-600 border-gray-300 hover:bg-gray-50`;
  }

  private filterApplications(): void {
    this.jobApplications$.pipe(
      takeUntil(this.destroy$)
    ).subscribe(applications => {
      let filtered = [...applications];

      // Apply search filter
      if (this.searchTerm.trim()) {
        const term = this.searchTerm.toLowerCase().trim();
        filtered = filtered.filter(app =>
          app.companyName.toLowerCase().includes(term) ||
          app.jobTitle.toLowerCase().includes(term) ||
          (app.notes && app.notes.toLowerCase().includes(term))
        );
      }

      // Apply status filter
      if (this.selectedStatuses.length > 0) {
        filtered = filtered.filter(app =>
          this.selectedStatuses.includes(app.status)
        );
      }

      // Sort by application date (most recent first)
      filtered.sort((a, b) => 
        new Date(b.applicationDate).getTime() - new Date(a.applicationDate).getTime()
      );

      this.filteredApplications = filtered;
    });
  }

  private updateStatistics(applications: JobApplication[]): void {
    const total = applications.length;
    const applied = applications.filter(app => app.status === JobStatus.APPLIED).length;
    const interviewing = applications.filter(app => app.status === JobStatus.INTERVIEWING).length;
    const offers = applications.filter(app => app.status === JobStatus.OFFER).length;
    const rejected = applications.filter(app => app.status === JobStatus.REJECTED).length;
    
    const successRate = total > 0 ? Math.round((offers / total) * 100) : 0;

    this.statistics = {
      total,
      applied,
      interviewing,
      offers,
      rejected,
      successRate
    };
  }

  navigateToDetails(id: string): void {
    window.location.href = `/job/${id}`;
  }

  getStatusClass(status: JobStatus): string {
    const baseClasses = 'status-badge';
    switch (status) {
      case JobStatus.APPLIED:
        return `${baseClasses} bg-blue-100 text-blue-800 border border-blue-200`;
      case JobStatus.INTERVIEWING:
        return `${baseClasses} bg-yellow-100 text-yellow-800 border border-yellow-200`;
      case JobStatus.OFFER:
        return `${baseClasses} bg-green-100 text-green-800 border border-green-200`;
      case JobStatus.REJECTED:
        return `${baseClasses} bg-red-100 text-red-800 border border-red-200`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800 border border-gray-200`;
    }
  }

  getStatusDisplay(status: JobStatus): string {
    switch (status) {
      case JobStatus.APPLIED:
        return 'Applied';
      case JobStatus.INTERVIEWING:
        return 'Interviewing';
      case JobStatus.OFFER:
        return 'Offer Received';
      case JobStatus.REJECTED:
        return 'Rejected';
      default:
        return status;
    }
  }

  getPriorityColor(priority: string = 'medium'): string {
    switch (priority.toLowerCase()) {
      case 'high':
        return 'bg-red-500 priority-high';
      case 'medium':
        return 'bg-yellow-500';
      case 'low':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getDaysAgo(date: Date): number {
    const today = new Date();
    const applicationDate = new Date(date);
    const diffTime = Math.abs(today.getTime() - applicationDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  }

  exportApplications(): void {
    try {
      const data = this.jobApplicationService.exportApplications();
      const blob = new Blob([data], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `job-applications-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      
      this.showNotification('Applications exported successfully!', 'success');
    } catch (error) {
      this.showNotification('Error exporting applications. Please try again.', 'error');
    }
  }

  importApplications(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const jsonData = e.target?.result as string;
          this.jobApplicationService.importApplications(jsonData);
          this.showNotification('Applications imported successfully!', 'success');
        } catch (error) {
          this.showNotification('Error importing applications. Please check the file format.', 'error');
        }
      };
      reader.readAsText(file);
    }
    
    // Reset the input
    input.value = '';
  }

  private showNotification(message: string, type: 'success' | 'error'): void {
    // You can implement a toast notification system here
    // For now, using alert as fallback
    alert(message);
  }
}