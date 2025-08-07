import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { AddJobComponent } from './add-job/add-job.component';
import { JobDetailsComponent } from './job-details/job-details.component';

export const routes: Routes = [
  { path: '', component: DashboardComponent },
  { path: 'add-job', component: AddJobComponent },
  { path: 'job/:id', component: JobDetailsComponent },
  { path: '**', redirectTo: '' }
];