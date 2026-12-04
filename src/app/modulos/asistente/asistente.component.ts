import { afterNextRender, ChangeDetectorRef, Component, DestroyRef, ElementRef, inject, Injector, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ApiAcademicaServicio } from '../../servicios/api-academica.servicio';

interface Mensaje {
  role: 'user' | 'assistant';
  content: string;
}

@Component({
  selector: 'app-asistente-academico',
  imports: [FormsModule],
  templateUrl: './asistente.component.html',
  styleUrl: './asistente.component.css',
})
export class AsistenteAcademicoComponent {
  private readonly api = inject(ApiAcademicaServicio);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly historial = viewChild<ElementRef<HTMLElement>>('historial');
  private readonly entrada = viewChild<ElementRef<HTMLTextAreaElement>>('entrada');
  mensajes: Mensaje[] = [];
  pregunta = '';
  ocupado = false;
  error = '';
  readonly sugerencias = [
    { icono: 'fact_check', titulo: 'Asistencia', pregunta: 'Resume la asistencia registrada del periodo activo.' },
    { icono: 'assignment', titulo: 'Matrículas', pregunta: '¿Cuántas matrículas activas hay en mi ámbito?' },
    { icono: 'menu_book', titulo: 'Apoyo pedagógico', pregunta: 'Sugiere una actividad de lectura para primaria.' },
  ];

  enviarConEnter(evento: KeyboardEvent): void {
    if (evento.key !== 'Enter' || evento.shiftKey || evento.isComposing) return;
    evento.preventDefault();
    if (!evento.repeat) void this.enviar();
  }

  nuevaConversacion(): void {
    if (this.ocupado) return;
    this.mensajes = [];
    this.error = '';
    this.entrada()?.nativeElement.focus({ preventScroll: true });
  }

  async enviar(texto = this.pregunta): Promise<void> {
    const contenido = texto.trim();
    if (!contenido || contenido.length > 3000 || this.ocupado) return;
    const borrador: Mensaje = { role: 'user', content: contenido };
    const historial = [...this.mensajes.slice(-8), borrador];
    this.pregunta = '';
    this.ocupado = true;
    this.error = '';
    this.mensajes = [...this.mensajes, borrador];
    this.entrada()?.nativeElement.focus({ preventScroll: true });
    this.desplazarAlFinal();
    try {
      const respuesta = await this.api.solicitar<{ answer: string }>('academic-assistant', 'POST', { messages: historial }, 100_000);
      this.mensajes = [...this.mensajes, { role: 'assistant', content: respuesta.answer }];
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'No se pudo obtener una respuesta.';
      this.mensajes = this.mensajes.slice(0, -1);
      this.pregunta = contenido;
    } finally {
      this.ocupado = false;
      this.cdr.markForCheck();
      this.desplazarAlFinal();
    }
  }

  private desplazarAlFinal(): void {
    if (this.destroyRef.destroyed) return;
    afterNextRender(() => {
      const historial = this.historial()?.nativeElement;
      if (historial) historial.scrollTop = historial.scrollHeight;
    }, { injector: this.injector });
  }
}
