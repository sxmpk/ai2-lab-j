import { TestBed } from '@angular/core/testing';
import { NavigationEnd, provideRouter, Router } from '@angular/router';
import { filter, firstValueFrom } from 'rxjs';
import { App } from './app';
import { routes } from './app.routes';
import { PersonLs } from './person-ls';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should render title', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Local Storage Contact List');
  });

  it('should redirect to the list and render the requested views', async () => {
    spyOn(TestBed.inject(PersonLs), 'getAll').and.returnValue([
      { firstName: 'Alice', lastName: 'Alyska', address: {} },
      { firstName: 'Bob', lastName: 'Bobsky', age: 22, address: { city: 'Szczecin' } },
    ]);
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const main = (fixture.nativeElement as HTMLElement).querySelector('main')!;
    fixture.detectChanges();

    await router.navigateByUrl('/');
    fixture.detectChanges();
    expect(router.url).toBe('/list');
    const links = [...main.querySelectorAll('li a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/details/0', '/details/1']);
    expect(links[0]?.textContent?.trim()).toBe('Alice Alyska (0)');
    expect(links[1]?.textContent?.trim()).toBe('Bob Bobsky (1)');

    await router.navigateByUrl('/details/0');
    fixture.detectChanges();
    expect(main.querySelector('h2')?.textContent?.trim()).toBe('Alice Alyska');

    await router.navigateByUrl('/details/1');
    fixture.detectChanges();
    expect(main.querySelector('h2')?.textContent?.trim()).toBe('Bob Bobsky');
    expect(main.textContent).toContain('Szczecin');

    await router.navigateByUrl('/details/42');
    fixture.detectChanges();
    expect(main.textContent).toContain('Nie znaleziono osoby o tym indeksie.');

    await router.navigateByUrl('/add');
    fixture.detectChanges();
    expect(main.querySelector('h2')?.textContent?.trim()).toBe('Dodaj osobę');

    await router.navigateByUrl('/not-found');
    fixture.detectChanges();
    expect(main.textContent).toContain('not-found works!');
  });

  it('should save a person, return to the list and delete the person from LocalStorage', async () => {
    let stored: string | null = null;
    spyOn(Storage.prototype, 'getItem').and.callFake(() => stored);
    spyOn(Storage.prototype, 'setItem').and.callFake((_key, value) => {
      stored = value;
    });

    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const element = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    await router.navigateByUrl('/add');
    fixture.detectChanges();
    await fixture.whenStable();

    for (const [name, value] of Object.entries({
      firstName: ' Celina ',
      lastName: 'Kowalska',
      city: 'Szczecin',
    })) {
      const input = element.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }

    const navigation = firstValueFrom(
      router.events.pipe(filter((event) => event instanceof NavigationEnd)),
    );
    element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await navigation;
    fixture.detectChanges();

    expect(router.url).toBe('/list');
    expect(element.querySelector('li')?.textContent).toContain('Celina Kowalska (0)');
    expect(TestBed.inject(PersonLs).getPerson(0)).toEqual({
      firstName: 'Celina',
      lastName: 'Kowalska',
      address: { city: 'Szczecin' },
    });

    const alice = { firstName: 'Alice', lastName: 'Alyska', address: {} };
    stored = JSON.stringify([alice]);
    element.querySelector<HTMLButtonElement>('li button')!.click();
    fixture.detectChanges();
    expect(element.querySelector('li')?.textContent).toContain('Alice Alyska (0)');
    expect(stored).toBe(JSON.stringify([alice]));

    element.querySelector<HTMLButtonElement>('li button')!.click();
    fixture.detectChanges();
    expect(element.querySelector('li')).toBeNull();
    expect(stored).toBe('[]');
  });
});
