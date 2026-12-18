import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";
import { ResampleDialogComponent } from "../worklist/result-entry/resample-dialog/resample-dialog.component";
import { LinkResamplingComponent } from "./link-resampling/link-resampling.component";
import { AuthGuard } from "src/app/supporting_files/shared/services/auth/auth.guard";
import { ResampledComponent } from "./resampled/resampled.component";



const routes: Routes = [
  {
      path: '',
      children: [
        {
          path: 'link-resampling',
          component: LinkResamplingComponent,
          canActivate: [AuthGuard],
          data: {
            componentName: 'Link-Resampling',
            moduleName: 'Resampling'
          }
        },
        {
          path: 'resampled',
          component: ResampledComponent,
          canActivate: [AuthGuard],
          data: {
            componentName: 'Resampling',
            moduleName: 'Resampling'
          }
        }
      ]
    }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ResamplingRoutingModule {}