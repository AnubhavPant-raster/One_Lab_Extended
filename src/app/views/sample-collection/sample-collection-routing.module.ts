import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PhlebotomyComponent } from './phlebotomy/phlebotomy.component';
import { AuthGuard } from 'src/app/supporting_files/shared/services/auth/auth.guard';

const routes: Routes = [
  {
    path: '',
    children: [
      {
        path: 'phlebotomy',
        component: PhlebotomyComponent,
        canActivate: [AuthGuard],
        data: {
          componentName: 'Phlebotomy',
          moduleName: 'Sample-collection'
        }
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SampleCollectionRoutingModule { }
