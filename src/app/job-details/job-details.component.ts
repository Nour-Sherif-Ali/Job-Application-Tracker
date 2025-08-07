import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { JobApplication, JobStatus, JOB_STATUS_OPTIONS } from '../../job-application';
import { JobApplicationService } from './../../job-application.service';

@Component({
  selector: 'app-job-details',
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './job-details.component.html',
  styleUrl: './job-details.component.css'
})
export class JobDetailsComponent implements OnInit {
  application: JobApplication | null = null;
  editForm: FormGroup;
  statusOptions = JOB_STATUS_OPTIONS;
  isEditing = false;
  isSubmitting = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private jobApplicationService: JobApplicationService,
    private fb: FormBuilder
  ) {
    this.editForm = this.fb.group({
      companyName: ['', [Validators.required, Validators.minLength(2)]],
      jobTitle: ['', [Validators.required, Validators.minLength(2)]],
      status: ['', Validators.required],
      applicationDate: ['', Validators.required],
      notes: ['']
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.application = this.jobApplicationService.getApplicationById(id) ?? null;
      if (this.application) {
        this.populateEditForm();
      }
    }
  }

  populateEditForm(): void {
    if (this.application) {
      this.editForm.patchValue({
        companyName: this.application.companyName,
        jobTitle: this.application.jobTitle,
        status: this.application.status,
        applicationDate: this.formatDateForInput(this.application.applicationDate),
        notes: this.application.notes
      });
    }
  }

  toggleEdit(): void {
    this.isEditing = !this.isEditing;
    if (this.isEditing) {
      this.populateEditForm();
    }
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.populateEditForm(); // Reset form to original values
  }

  onSave(): void {
    if (this.editForm.valid && this.application) {
      this.isSubmitting = true;
      
      const formValue = this.editForm.value;
      const updates = {
        companyName: formValue.companyName,
        jobTitle: formValue.jobTitle,
        status: formValue.status as JobStatus,
        applicationDate: new Date(formValue.applicationDate),
        notes: formValue.notes || ''
      };

      this.jobApplicationService.updateApplication(this.application.id, updates);
      
      // Update local reference
      this.application = { ...this.application, ...updates };
      
      setTimeout(() => {
        this.isSubmitting = false;
        this.isEditing = false;
      }, 500);
    }
  }

  deleteApplication(): void {
    if (this.application && confirm('Are you sure you want to delete this job application? This action cannot be undone.')) {
      this.jobApplicationService.deleteApplication(this.application.id);
      this.router.navigate(['/']);
    }
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  getStatusClass(status: JobStatus): string {
    switch (status) {
      case JobStatus.APPLIED:
        return 'bg-blue-100 text-blue-800';
      case JobStatus.INTERVIEWING:
        return 'bg-yellow-100 text-yellow-800';
      case JobStatus.OFFER:
        return 'bg-green-100 text-green-800';
      case JobStatus.REJECTED:
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  formatDateTime(date: Date): string {
    return new Date(date).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatDateForInput(date: Date): string {
    return new Date(date).toISOString().split('T')[0];
  }
}
