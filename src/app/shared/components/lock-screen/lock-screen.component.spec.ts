import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { LockScreenComponent } from './lock-screen.component';
import { AppLockService } from '../../../core/services/app-lock.service';

class FakeAppLockService {
  readonly locked = signal(true);
  unlockResult = true;
  unlock = jasmine.createSpy('unlock').and.callFake(async () => this.unlockResult);
  usePassword = jasmine.createSpy('usePassword').and.resolveTo();
}

describe('LockScreenComponent', () => {
  let fixture: ComponentFixture<LockScreenComponent>;
  let component: LockScreenComponent;
  let lock: FakeAppLockService;
  let router: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    lock = new FakeAppLockService();
    router = jasmine.createSpyObj<Router>('Router', ['navigateByUrl']);
    router.navigateByUrl.and.resolveTo(true);
    await TestBed.configureTestingModule({
      imports: [LockScreenComponent],
      providers: [
        { provide: AppLockService, useValue: lock },
        { provide: Router, useValue: router },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(LockScreenComponent);
    component = fixture.componentInstance;
  });

  it('asks for the fingerprint as soon as it appears', async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    expect(lock.unlock).toHaveBeenCalledTimes(1);
  });

  it('shows an error when verification fails', async () => {
    lock.unlockResult = false;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(component.failed()).toBeTrue();
    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
  });

  it('usePassword logs out and goes to login', async () => {
    await component.usePassword();
    expect(lock.usePassword).toHaveBeenCalled();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/login', { replaceUrl: true });
  });
});
