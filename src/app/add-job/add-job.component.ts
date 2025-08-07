import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { JobApplicationService } from './../../job-application.service';
import { JobStatus, JOB_STATUS_OPTIONS } from './../../job-application';

@Component({
  selector: 'app-add-job',
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  templateUrl: './add-job.component.html',
  styleUrl: './add-job.component.css'
})
export class AddJobComponent {
  jobForm: FormGroup;
  statusOptions = JOB_STATUS_OPTIONS;
  isSubmitting = false;

  constructor(
    private fb: FormBuilder,
    private jobApplicationService: JobApplicationService,
    private router: Router
  ) {
    this.jobForm = this.fb.group({
      companyName: ['', [Validators.required, Validators.minLength(2)]],
      jobTitle: ['', [Validators.required, Validators.minLength(2)]],
      status: ['', Validators.required],
      applicationDate: ['', Validators.required],
      notes: ['']
    });

    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    this.jobForm.patchValue({ applicationDate: today });
  }

  onSubmit(): void {
    if (this.jobForm.valid) {
      this.isSubmitting = true;
      
      const formValue = this.jobForm.value;
      const applicationData = {
        companyName: formValue.companyName,
        jobTitle: formValue.jobTitle,
        status: formValue.status as JobStatus,
        applicationDate: new Date(formValue.applicationDate),
        notes: formValue.notes || ''
      };

      this.jobApplicationService.addApplication(applicationData);
      
      // Simulate a brief delay for better UX
      setTimeout(() => {
        this.isSubmitting = false;
        this.router.navigate(['/']);
      }, 500);
    }
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

}
