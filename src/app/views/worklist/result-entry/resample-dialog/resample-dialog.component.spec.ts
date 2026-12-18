import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResampleDialogComponent } from './resample-dialog.component';

describe('ResampleDialogComponent', () => {
  let component: ResampleDialogComponent;
  let fixture: ComponentFixture<ResampleDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ResampleDialogComponent]
    });
    fixture = TestBed.createComponent(ResampleDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
