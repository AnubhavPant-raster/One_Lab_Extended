import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LinkResamplingComponent } from './link-resampling.component';

describe('LinkResamplingComponent', () => {
  let component: LinkResamplingComponent;
  let fixture: ComponentFixture<LinkResamplingComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LinkResamplingComponent]
    });
    fixture = TestBed.createComponent(LinkResamplingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
