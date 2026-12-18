import { Component, Inject } from "@angular/core";
import { MAT_DIALOG_DATA, MatDialogRef } from "@angular/material/dialog";
import { FormControl, Validators } from "@angular/forms";
import { HttpParams } from "@angular/common/http";
import { MatSnackBar } from "@angular/material/snack-bar";
import { HttpCoreApiService } from "src/app/supporting_files/shared/services/common/http-core-api.service";
import { lisBaseUrl } from "src/app/supporting_files/shared/util/constants";

@Component({
  selector: "app-link-resample-dialog",
  templateUrl: "./link-resample-dialog.component.html",
  styleUrls: ["./link-resample-dialog.component.scss"],
})
export class LinkResampleDialogComponent {
  public labNumberControl = new FormControl<string>("", {
    nonNullable: true,
    validators: [Validators.required],
  });

  public samples: any[] = [];

  public loading = false;

  public searched = false;

  constructor(
    private dialogRef: MatDialogRef<LinkResampleDialogComponent>,

    @Inject(MAT_DIALOG_DATA)
    public data: any,

    private coreApiService: HttpCoreApiService,

    private matSnackBar: MatSnackBar,
  ) {}

  public search(): void {
    if (this.labNumberControl.invalid) {
      this.labNumberControl.markAsTouched();
      return;
    }

    const labNumber = this.labNumberControl.value.trim();

    const params = new HttpParams().set("labNumber", labNumber);

    this.loading = true;
    this.searched = true;

    this.coreApiService.getAll(
      lisBaseUrl + "get-labpatientsample-by-labnumber",
      (response: any[]) => {
        console.log("New sample response:", response);

        this.samples = response || [];

        this.loading = false;
      },
      (error: any) => {
        console.error("Error searching lab number:", error);

        this.samples = [];
        this.loading = false;

        this.matSnackBar.open("Failed to search lab number.", "Close", {
          duration: 4000,
        });
      },
      params,
    );
  }

  public linkSample(sample: any): void {
    if (!sample?.id) {
      return;
    }

    const request = {
      oldSampleId: this.data.oldSampleId,
      newSampleId: sample.id,
    };

    console.log("link resample request:", request);

    const url = lisBaseUrl + "link-resample-labpatientsample";

    this.loading = true;

    this.coreApiService.update(
      url,

      request,

      () => {
        this.loading = false;

        this.matSnackBar.open("Resample linked successfully.", "Close", {
          duration: 3000,
        });

        this.dialogRef.close(true);
      },

      (error: any) => {
        this.loading = false;

        console.error("Error linking resample:", error);

        const message =
          typeof error?.error === "string"
            ? error.error
            : "Failed to link resample.";

        this.matSnackBar.open(message, "Close", {
          duration: 4000,
        });
      },
    );
  }

  public cancel(): void {
    this.dialogRef.close();
  }
}
