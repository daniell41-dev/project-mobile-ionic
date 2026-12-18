import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { DeepLinkService } from './deep-link.service';

describe('DeepLinkService', () => {
  let service: DeepLinkService;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    router = jasmine.createSpyObj<Router>('Router', ['navigateByUrl']);
    router.navigateByUrl.and.resolveTo(true);
    TestBed.configureTestingModule({ providers: [{ provide: Router, useValue: router }] });
    service = TestBed.inject(DeepLinkService);
  });

  it('navigates to the route of a valid link', () => {
    expect(service.open('nimbo://movimientos')).toBeTrue();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/tabs/transactions');
  });

  it('ignores invalid links', () => {
    expect(service.open('https://example.com')).toBeFalse();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('does nothing on the web', async () => {
    await service.init();
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });
});
