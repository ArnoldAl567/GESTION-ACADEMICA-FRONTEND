import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-paginacion',
  template: `
    <nav class="pagination-bar" aria-label="Paginación">
      @if (total !== null) {
        <p class="pagination-summary">
          @if (total > 0) {
            Mostrando <strong>{{ desde }}–{{ hasta }}</strong> de <strong>{{ total }}</strong> registros
          } @else {
            Sin registros
          }
        </p>
      }
      <div class="pagination-controls">
        <button type="button" class="pagination-nav" aria-label="Página anterior"
          [disabled]="ocupado || pagina <= 1" (click)="cambiarPagina.emit(pagina - 1)">
          <span class="material-symbols-rounded" aria-hidden="true">chevron_left</span>
          <span class="pagination-label">Anterior</span>
        </button>
        <span class="pagination-current" role="status" aria-live="polite" aria-atomic="true">
          Página <strong>{{ pagina }}</strong> de <strong>{{ ultimaPagina }}</strong>
        </span>
        <button type="button" class="pagination-nav" aria-label="Página siguiente"
          [disabled]="ocupado || pagina >= ultimaPagina" (click)="cambiarPagina.emit(pagina + 1)">
          <span class="pagination-label">Siguiente</span>
          <span class="material-symbols-rounded" aria-hidden="true">chevron_right</span>
        </button>
      </div>
    </nav>
  `,
  styleUrl: './paginacion.component.css',
})
export class PaginacionComponent {
  @Input() pagina = 1;
  @Input() ultimaPagina = 1;
  @Input() total: number | null = null;
  @Input() desde = 0;
  @Input() hasta = 0;
  @Input() ocupado = false;
  @Output() cambiarPagina = new EventEmitter<number>();
}
