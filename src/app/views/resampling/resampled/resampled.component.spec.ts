import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResampledComponent } from './resampled.component';

describe('ResampledComponent', () => {
  let component: ResampledComponent;
  let fixture: ComponentFixture<ResampledComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ResampledComponent]
    });
    fixture = TestBed.createComponent(ResampledComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
