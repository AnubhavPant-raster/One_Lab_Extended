import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { AuditLogsComponent } from './audit-logs/audit-logs.component';
import { AuthGuard } from 'src/app/supporting_files/shared/services/auth/auth.guard';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'audit-logs',
        component: AuditLogsComponent,
        canActivate: [AuthGuard],
        data: {
          componentName: 'Audit-Logs',
          moduleName: 'Activity-logs'
        }
      }
    ]
  }
];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ActivityLogsRoutingModule { }
