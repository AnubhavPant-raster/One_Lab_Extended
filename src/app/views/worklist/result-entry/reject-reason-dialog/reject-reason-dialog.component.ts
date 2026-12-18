import { Component, Inject } from "@angular/core";
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
} from "@angular/material/dialog";
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators,
} from "@angular/forms";

@Component({
  selector: "app-reject-reason-dialog",
  templateUrl: "./reject-reason-dialog.component.html",
  styleUrls: ["./reject-reason-dialog.component.scss"],
})
export class RejectReasonDialogComponent {

  public form: FormGroup;

  public reasonControl = new FormControl<string>(
    "",
    {
      nonNullable: true,
      validators: [
        Validators.required,
        Validators.maxLength(500),
      ],
    }
  );

  constructor(
    private dialogRef: MatDialogRef<RejectReasonDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    this.form = new FormGroup({
      reason: this.reasonControl,
    });
  }

  public submit(): void {
    if (this.reasonControl.invalid) {
      this.reasonControl.markAsTouched();
      return;
    }

    this.dialogRef.close({
      sampleId: this.data.sampleId,
      reason: this.reasonControl.value.trim(),
    });
  }

  public cancel(): void {
    this.dialogRef.close();
  }
}