import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AppLockService, RELOCK_AFTER_MS } from './app-lock.service';
import { AuthService } from './auth.service';
import { BiometricService } from './biometric.service';

class FakeAuthService {
  readonly isAuthenticated = signal(true);
  logout = jasmine.createSpy('logout').and.callFake(async () => this.isAuthenticated.set(false));
}

class FakeBiometricService {
  readonly enabled = signal(true);
  available = true;
  verifyResult = true;
  loadSetting = async () => undefined;
  isAvailable = async () => this.available;
  verify = jasmine.createSpy('verify').and.callFake(async () => this.verifyResult);
}

// Evita registrar listeners reales de Capacitor en los tests.
class TestableAppLockService extends AppLockService {
  native = false;
  listenersAdded = false;
  protected override isNative() { return this.native; }
  protected override async addLifecycleListeners() { this.listenersAdded = true; }
}

describe('AppLockService', () => {
  let service: TestableAppLockService;
  let auth: FakeAuthService;
  let biometric: FakeBiometricService;

  beforeEach(() => {
    auth = new FakeAuthService();
    biometric = new FakeBiometricService();
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: auth },
        { provide: BiometricService, useValue: biometric },
      ],
    });
    service = TestBed.runInInjectionContext(() => new TestableAppLockService());
  });

  it('starts unlocked', () => {
    expect(service.locked()).toBeFalse();
  });

  it('locks on start when there is a session and biometrics are enabled and available', async () => {
    await service.init();
    expect(service.locked()).toBeTrue();
  });

  it('does not lock without a session', async () => {
    auth.isAuthenticated.set(false);
    await service.init();
    expect(service.locked()).toBeFalse();
  });

  it('does not lock when the user has not enabled biometrics', async () => {
    biometric.enabled.set(false);
    await service.init();
    expect(service.locked()).toBeFalse();
  });

  it('does not lock when the device has no biometrics (web demo)', async () => {
    biometric.available = false;
    await service.init();
    expect(service.locked()).toBeFalse();
  });

  it('registers lifecycle listeners only on native platforms', async () => {
    await service.init();
    expect(service.listenersAdded).toBeFalse();
    service.native = true;
    await service.init();
    expect(service.listenersAdded).toBeTrue();
  });

  it('unlocks when the fingerprint is verified', async () => {
    await service.init();
    expect(await service.unlock()).toBeTrue();
    expect(biometric.verify).toHaveBeenCalledWith('Desbloquea Nimbo');
    expect(service.locked()).toBeFalse();
  });

  it('stays locked when verification fails', async () => {
    await service.init();
    biometric.verifyResult = false;
    expect(await service.unlock()).toBeFalse();
    expect(service.locked()).toBeTrue();
  });

  it('re-locks after being in background longer than the threshold', async () => {
    service.onPause(0);
    await service.onResume(RELOCK_AFTER_MS);
    expect(service.locked()).toBeTrue();
  });

  it('does not re-lock after a short trip to background', async () => {
    service.onPause(0);
    await service.onResume(RELOCK_AFTER_MS - 1);
    expect(service.locked()).toBeFalse();
  });

  it('ignores resume without a previous pause', async () => {
    await service.onResume(RELOCK_AFTER_MS * 10);
    expect(service.locked()).toBeFalse();
  });

  it('usePassword logs out and removes the lock', async () => {
    await service.init();
    await service.usePassword();
    expect(auth.logout).toHaveBeenCalled();
    expect(service.locked()).toBeFalse();
  });
});
