import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SelectorGradoSeccionComponent } from '../../componentes/academico/selector-grado-seccion.component';
import { EstadoVacioComponent } from '../../componentes/interfaz/estado-vacio.component';
import { Aula, LibretaAcademica, PeriodoAcademico } from '../../modelos/academicos.modelos';

@Component({
  selector: 'app-seguimiento',
  standalone: true,
  imports: [CommonModule, FormsModule, SelectorGradoSeccionComponent, EstadoVacioComponent],
  templateUrl: './seguimiento.component.html',
  styles: `
    .panel-evolucion { padding: 20px; margin-top: 16px; }
    .panel-evolucion details { padding: 12px 0; border-bottom: 1px solid var(--line, #dbe3ee); }
    .panel-evolucion summary { cursor: pointer; font-weight: 600; }
    .panel-evolucion h3 { margin-top: 12px; }
    .evolucion-fila { padding: 8px 0; display: flex; flex-wrap: wrap; justify-content: space-between; gap: 8px; }
    .evolucion-fila p { white-space: pre-wrap; }
    .periodos-evolucion { display: flex; flex-wrap: wrap; gap: 6px; }
  `,
})
export class SeguimientoComponent {
  @Input() libretas: LibretaAcademica[] = [];
  @Input() aulas: Aula[] = [];
  @Input() periodos: PeriodoAcademico[] = [];
  @Input() aulaId = 0;
  @Input() periodo = 0;
  @Input() personal = false;
  @Input() puedeObservar = false;
  @Input() puedeExportar = true;
  @Input() ocupado = false;
  @Input() periodoCerrado = false;

  @Output() aulaIdChange = new EventEmitter<number>();
  @Output() periodoChange = new EventEmitter<number>();
  @Output() recargar = new EventEmitter<void>();
  @Output() imprimir = new EventEmitter<void>();
  @Output() observar = new EventEmitter<LibretaAcademica>();
  @Output() descargar = new EventEmitter<LibretaAcademica>();

  iniciales(nombre: string): string {
    return nombre.split(' ').filter(Boolean).slice(0, 2).map(value => value[0]).join('');
  }
}
