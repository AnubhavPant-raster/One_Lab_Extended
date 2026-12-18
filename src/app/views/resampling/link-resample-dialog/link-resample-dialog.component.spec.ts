import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LinkResampleDialogComponent } from './link-resample-dialog.component';

describe('LinkResampleDialogComponent', () => {
  let component: LinkResampleDialogComponent;
  let fixture: ComponentFixture<LinkResampleDialogComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LinkResampleDialogComponent]
    });
    fixture = TestBed.createComponent(LinkResampleDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
