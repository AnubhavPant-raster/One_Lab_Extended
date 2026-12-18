import { HttpParams } from "@angular/common/http";
import { Component, Inject } from "@angular/core";
import { FormControl, Validators } from "@angular/forms";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { MatSnackBar } from "@angular/material/snack-bar";
import { HttpCoreApiService } from "src/app/supporting_files/shared/services/common/http-core-api.service";
import { lisBaseUrl } from "src/app/supporting_files/shared/util/constants";

@Component({
  selector: "app-resample-dialog",
  templateUrl: "./resample-dialog.component.html",
  styleUrls: ["./resample-dialog.component.scss"],
})
export class ResampleDialogComponent {
  public resampleReasons: any[] = [];
  public loading: boolean = false;

  public reasonControl = new FormControl<any>(null, Validators.required);

  constructor(
    private dialogRef: MatDialogRef<ResampleDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private coreApiService: HttpCoreApiService,
    private matSnackBar: MatSnackBar,
  ) {
    this.loadResampleReasons();
  }

  private loadResampleReasons(): void {
    this.loading = true;

    let params = new HttpParams();

    this.coreApiService.getAll(
      lisBaseUrl + "get-resamples",
      (response: any) => {
        this.resampleReasons = response?.content || [];
        this.loading = false;
      },
      (error: any) => {
        this.loading = false;

        this.matSnackBar.open("Failed to load resample reasons.", "Close", {
          duration: 4000,
        });
      },
      params,
    );
  }

  public submit(): void {
    if (this.reasonControl.invalid) {
      this.reasonControl.markAsTouched();
      return;
    }

    this.dialogRef.close({
      sampleId: this.data.sampleId,
      resampleReasonId: this.reasonControl.value.id,
    });
  }

  public cancel(): void {
    this.dialogRef.close();
  }
}
