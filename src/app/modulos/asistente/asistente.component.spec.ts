import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ApiAcademicaServicio } from '../../servicios/api-academica.servicio';
import { AsistenteAcademicoComponent } from './asistente.component';

describe('AsistenteAcademicoComponent', () => {
  it('envía con Enter y conserva la escritura con Shift o un método de composición', async () => {
    const solicitar = jasmine.createSpy('solicitar').and.resolveTo({ answer: 'Hay matrículas activas.' });
    await TestBed.configureTestingModule({
      imports: [AsistenteAcademicoComponent],
      providers: [
        provideZonelessChangeDetection(),
        { provide: ApiAcademicaServicio, useValue: { solicitar } },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(AsistenteAcademicoComponent);
    await fixture.whenStable();
    const pantalla: HTMLElement = fixture.nativeElement;
    const entrada = pantalla.querySelector('textarea')!;
    entrada.value = '¿Cuántas matrículas hay?';
    entrada.dispatchEvent(new Event('input', { bubbles: true }));
    await fixture.whenStable();

    const pulsarEnter = (opciones: KeyboardEventInit = {}) => entrada.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true, ...opciones }),
    );
    expect(pulsarEnter({ shiftKey: true })).toBeTrue();
    expect(pulsarEnter({ isComposing: true })).toBeTrue();
    expect(solicitar).not.toHaveBeenCalled();
    expect(pulsarEnter()).toBeFalse();
    pulsarEnter({ repeat: true });
    await fixture.whenStable();

    expect(solicitar).toHaveBeenCalledOnceWith('academic-assistant', 'POST', {
      messages: [{ role: 'user', content: '¿Cuántas matrículas hay?' }],
    }, 100_000);
    expect(entrada.value).toBe('');
    expect(pantalla.querySelector('[role="log"]')?.textContent).toContain('Hay matrículas activas.');
  });
});
