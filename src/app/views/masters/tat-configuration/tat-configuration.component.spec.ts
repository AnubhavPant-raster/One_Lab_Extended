import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TatConfigurationComponent } from './tat-configuration.component';

describe('TatConfigurationComponent', () => {
  let component: TatConfigurationComponent;
  let fixture: ComponentFixture<TatConfigurationComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [TatConfigurationComponent]
    });
    fixture = TestBed.createComponent(TatConfigurationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
