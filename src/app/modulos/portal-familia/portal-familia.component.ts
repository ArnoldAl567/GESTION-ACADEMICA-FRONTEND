import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, Input, OnChanges, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiAcademicaServicio } from '../../servicios/api-academica.servicio';

interface ResumenFamiliar {
  id: number;
  alumna: { name: string };
  aula: { grade: number; section: string };
  tareas: {
    id: number; type: string; title: string; description: string; course?: { name: string };
    scheduled_on: string; due_on: string | null; materials: string | null;
  }[];
  observaciones: {
    id: number; type: string; observation: string; observed_on: string;
    action_taken: string | null; follow_up_on: string | null; status: string;
  }[];
}

@Component({
  selector: 'app-portal-familia',
  imports: [DatePipe, RouterLink],
  templateUrl: './portal-familia.component.html',
  styles: `
    .ficha { padding: 20px; margin-bottom: 16px; }
    .ficha > header, .accesos { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .accesos { margin-bottom: 16px; }
    .accesos a { text-decoration: none; }
    .contenido { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,280px),1fr)); gap: 18px; margin-top: 14px; }
    .registro { padding: 10px 0; border-bottom: 1px solid var(--line,#dbe3ee); }
    .registro p { white-space: pre-wrap; overflow-wrap: anywhere; }
  `,
})
export class PortalFamiliaComponent implements OnChanges {
  @Input() anio = 0;
  private readonly api = inject(ApiAcademicaServicio);
  private readonly cdr = inject(ChangeDetectorRef);
  private consulta = 0;
  fichas: ResumenFamiliar[] = [];
  cargando = false;
  error = '';

  ngOnChanges(): void {
    if (this.anio) void this.cargar();
  }

  async cargar(): Promise<void> {
    const consulta = ++this.consulta;
    this.cargando = true;
    this.error = '';
    try {
      const respuesta = await this.api.solicitar<{ data: ResumenFamiliar[] }>('family-portal?year=' + this.anio);
      if (consulta === this.consulta) this.fichas = respuesta.data;
    } catch (error) {
      if (consulta === this.consulta) this.error = error instanceof Error ? error.message : 'No se pudo cargar el seguimiento.';
    } finally {
      if (consulta === this.consulta) this.cargando = false;
      this.cdr.markForCheck();
    }
  }
}
