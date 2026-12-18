import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuditLogsComponent } from './audit-logs/audit-logs.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivityLogsRoutingModule } from './activity-logs-routing.module';
import { RiFlexLayoutModule } from 'ri-flex-layout';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDialogModule } from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSelectModule } from '@angular/material/select';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatIconModule } from '@angular/material/icon';
import { SharedModule } from 'src/app/supporting_files/shared/shared.module';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { NgScrollbarModule } from 'ngx-scrollbar';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSortModule } from '@angular/material/sort';
import { MatTooltipModule } from '@angular/material/tooltip';
import { A11yModule } from '@angular/cdk/a11y';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatMenuModule } from '@angular/material/menu';
import { MatRadioModule } from '@angular/material/radio';
import { MatDividerModule } from '@angular/material/divider';



@NgModule({
  declarations: [AuditLogsComponent],
  imports: [
    CommonModule,
        ActivityLogsRoutingModule,
        CommonModule,
        RiFlexLayoutModule,
        FormsModule,
        ReactiveFormsModule,
        MatInputModule,
        MatDatepickerModule,
        MatNativeDateModule,
        MatDialogModule,
        MatDividerModule,
        MatSelectModule,
        MatCheckboxModule,
        MatListModule,
        MatButtonModule,
        MatPaginatorModule,
        MatTableModule,
        NgScrollbarModule,
        MatFormFieldModule,
        MatCardModule,
        SharedModule,
        MatIconModule,
        MatAutocompleteModule,
        MatProgressBarModule,
        MatSortModule,
        MatTooltipModule,
        A11yModule,
        MatProgressSpinnerModule,
        MatMenuModule,
        MatRadioModule
  ]
})
export class ActivityLogsModule { }
