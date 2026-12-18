import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TatAlertsComponent } from './tat-alerts.component';

describe('TatAlertsComponent', () => {
  let component: TatAlertsComponent;
  let fixture: ComponentFixture<TatAlertsComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TatAlertsComponent]
    });
    fixture = TestBed.createComponent(TatAlertsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
