import { DatePipe } from '@angular/common';
import { ChangeDetectorRef, Component, Input, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PaginacionComponent } from '../../componentes/interfaz/paginacion.component';
import { ArchivoAcademico, Classroom, Page } from '../../modelos/academicos.modelos';
import { ApiAcademicaServicio } from '../../servicios/api-academica.servicio';

interface FormularioArchivo {
  id?: number;
  title: string;
  folder: string;
  classroom_id: number | null;
  visible_to_families: boolean;
}

@Component({
  selector: 'app-aula-drive',
  imports: [DatePipe, FormsModule, PaginacionComponent],
  templateUrl: './aula-drive.component.html',
  styleUrl: './aula-drive.component.css',
})
export class AulaDriveComponent implements OnInit {
  @Input() aulas: Classroom[] = [];
  @Input() institucion = false;
  @Input() crear = false;
  @Input() editar = false;
  @Input() eliminar = false;

  private readonly api = inject(ApiAcademicaServicio);
  private readonly cdr = inject(ChangeDetectorRef);
  archivos: ArchivoAcademico[] = [];
  carpetas: string[] = [];
  busqueda = '';
  carpeta = '';
  pagina = 1;
  ultimaPagina = 1;
  borrador: FormularioArchivo | null = null;
  archivo: File | null = null;
  borrar: ArchivoAcademico | null = null;
  ocupado = false;
  error = '';
  aviso = '';

  ngOnInit(): void {
    void this.cargar();
  }

  async cargar(pagina = 1): Promise<void> {
    await this.operacion(async () => this.listar(pagina));
  }

  private async listar(pagina: number): Promise<void> {
    const filtros = new URLSearchParams({ q: this.busqueda, folder: this.carpeta, page: String(pagina) });
    const resultado = await this.api.solicitar<Page<ArchivoAcademico> & { folders: string[] }>(
      'academic-drive?' + filtros,
    );
    this.archivos = resultado.data;
    this.carpetas = resultado.folders;
    this.pagina = resultado.current_page;
    this.ultimaPagina = resultado.last_page;
  }

  abrir(registro?: ArchivoAcademico): void {
    this.error = '';
    this.archivo = null;
    this.borrador = {
      id: registro?.id,
      title: registro?.title ?? '',
      folder: registro?.folder ?? this.carpeta,
      classroom_id: registro?.classroom_id ?? (this.institucion ? null : this.aulas[0]?.id ?? null),
      visible_to_families: registro?.visible_to_families ?? false,
    };
  }

  seleccionarArchivo(evento: Event): void {
    this.archivo = (evento.target as HTMLInputElement).files?.[0] ?? null;
  }

  async guardar(): Promise<void> {
    const registro = this.borrador;
    if (!registro || (!registro.id && !this.archivo)) return;
    await this.operacion(async () => {
      if (registro.id) {
        await this.api.solicitar('academic-drive/' + registro.id, 'PUT', registro);
      } else {
        const datos = new FormData();
        datos.set('title', registro.title);
        datos.set('folder', registro.folder);
        datos.set('classroom_id', registro.classroom_id?.toString() ?? '');
        datos.set('visible_to_families', registro.visible_to_families ? '1' : '0');
        datos.set('file', this.archivo!);
        await this.api.solicitar('academic-drive', 'POST', datos, 60_000);
      }
      this.borrador = null;
      this.aviso = 'Archivo guardado.';
      await this.listar(1);
    });
  }

  async eliminarArchivo(): Promise<void> {
    const registro = this.borrar;
    if (!registro) return;
    await this.operacion(async () => {
      await this.api.solicitar('academic-drive/' + registro.id, 'DELETE');
      this.borrar = null;
      this.aviso = 'Archivo eliminado.';
      await this.listar(1);
    });
  }

  esPrevisualizable(archivo: ArchivoAcademico): boolean {
    return ['application/pdf', 'image/png', 'image/jpeg', 'image/webp', 'text/plain'].includes(archivo.mime);
  }

  private async operacion(accion: () => Promise<void>): Promise<void> {
    if (this.ocupado) return;
    this.error = '';
    this.ocupado = true;
    try {
      await accion();
    } catch (error) {
      this.error = error instanceof Error ? error.message : 'No se pudo completar la operación.';
    } finally {
      this.ocupado = false;
      this.cdr.markForCheck();
    }
  }
}
