import { ChangeDetectorRef, Component, inject } from '@angular/core';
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
  styles: `
    .conversacion { padding: 20px; margin-bottom: 16px; }
    .preguntas { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
    .lista { display: grid; gap: 12px; }
    .mensaje { max-width: 85%; padding: 12px; border-radius: 10px; border: 1px solid var(--line,#dbe3ee); overflow-wrap: anywhere; }
    .mensaje.propio { margin-left: auto; border-color: #3b82f6; }
    .mensaje p { margin-bottom: 0; white-space: pre-wrap; }
    form label, form textarea { display: block; width: 100%; }
    textarea { margin-block: 8px 12px; padding: 10px; }
  `,
})
export class AsistenteAcademicoComponent {
  private readonly api = inject(ApiAcademicaServicio);
  private readonly cdr = inject(ChangeDetectorRef);
  mensajes: Mensaje[] = [];
  pregunta = '';
  ocupado = false;
  error = '';
  readonly sugerencias = [
    'Resume la asistencia registrada del periodo activo.',
    '¿Cuántas matrículas activas hay en mi ámbito?',
    'Sugiere una actividad de lectura para primaria.',
  ];

  async enviar(texto = this.pregunta): Promise<void> {
    const contenido = texto.trim();
    if (!contenido || contenido.length > 3000 || this.ocupado) return;
    const borrador: Mensaje = { role: 'user', content: contenido };
    const historial = [...this.mensajes.slice(-8), borrador];
    this.pregunta = '';
    this.ocupado = true;
    this.error = '';
    this.mensajes = [...this.mensajes, borrador];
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
    }
  }
}
