export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          role: string;
          nombre_completo: string | null;
          telefono: string | null;
          foto_url: string | null;
          color: string;
          zona: string | null;
          token_extension: string | null;
          activo: boolean;
          actividad_acceso: "ninguno" | "propia" | "equipo";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          role?: string;
          nombre_completo?: string | null;
          telefono?: string | null;
          foto_url?: string | null;
          color?: string;
          zona?: string | null;
          activo?: boolean;
          actividad_acceso?: "ninguno" | "propia" | "equipo";
        };
        Update: {
          email?: string | null;
          role?: string;
          nombre_completo?: string | null;
          telefono?: string | null;
          foto_url?: string | null;
          color?: string;
          zona?: string | null;
          token_extension?: string | null;
          activo?: boolean;
          actividad_acceso?: "ninguno" | "propia" | "equipo";
          updated_at?: string;
        };
      };
      clientes: {
        Row: {
          id: string;
          user_id: string;
          nombre: string;
          email: string | null;
          telefono: string | null;
          tipo_cliente: "particular" | "empresa";
          cliente_padre_id: string | null;
          documento_fiscal: string | null;
          tipo_documento: "dni" | "nie" | "cif" | "vat" | null;
          direccion: string | null;
          codigo_postal: string | null;
          localidad: string | null;
          notas: string | null;
          es_cliente: boolean;
          activo: boolean;
          etiqueta: "fallecido" | null;
          presupuesto_logo_url: string | null;
          presupuesto_cabecera_url: string | null;
          plantilla_presupuesto: "deportivo" | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          nombre: string;
          email?: string | null;
          telefono?: string | null;
          tipo_cliente?: "particular" | "empresa";
          cliente_padre_id?: string | null;
          documento_fiscal?: string | null;
          tipo_documento?: "dni" | "nie" | "cif" | "vat" | null;
          direccion?: string | null;
          codigo_postal?: string | null;
          localidad?: string | null;
          notas?: string | null;
          es_cliente?: boolean;
          activo?: boolean;
          etiqueta?: "fallecido" | null;
          presupuesto_logo_url?: string | null;
          presupuesto_cabecera_url?: string | null;
          plantilla_presupuesto?: "deportivo" | null;
        };
        Update: {
          nombre?: string;
          email?: string | null;
          telefono?: string | null;
          tipo_cliente?: "particular" | "empresa";
          cliente_padre_id?: string | null;
          documento_fiscal?: string | null;
          tipo_documento?: "dni" | "nie" | "cif" | "vat" | null;
          direccion?: string | null;
          codigo_postal?: string | null;
          localidad?: string | null;
          notas?: string | null;
          es_cliente?: boolean;
          activo?: boolean;
          etiqueta?: "fallecido" | null;
          presupuesto_logo_url?: string | null;
          presupuesto_cabecera_url?: string | null;
          plantilla_presupuesto?: "deportivo" | null;
          updated_at?: string;
        };
      };
      clientes_notas: {
        Row: {
          id: string;
          cliente_id: string;
          actor_id: string | null;
          texto: string;
          tipo: "nota" | "llamada" | "interes" | "otro";
          created_at: string;
        };
        Insert: {
          cliente_id: string;
          actor_id?: string | null;
          texto: string;
          tipo?: "nota" | "llamada" | "interes" | "otro";
          created_at?: string;
        };
        Update: {
          texto?: string;
          tipo?: "nota" | "llamada" | "interes" | "otro";
        };
      };
      facturas: {
        Row: {
          id: string;
          user_id: string;
          cliente_id: string | null;
          presupuesto_id: string | null;
          numero: string;
          estado: string;
          concepto: string | null;
          fecha_emision: string | null;
          fecha_vencimiento: string | null;
          base_imponible: number;
          porcentaje_impuesto: number;
          importe_impuesto: number;
          irpf_porcentaje: number;
          irpf_importe: number;
          porcentaje_descuento: number;
          importe_descuento: number;
          total: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          cliente_id?: string | null;
          presupuesto_id?: string | null;
          numero: string;
          estado?: string;
          concepto?: string | null;
          fecha_emision?: string | null;
          fecha_vencimiento?: string | null;
          irpf_porcentaje?: number;
        };
        Update: {
          cliente_id?: string | null;
          presupuesto_id?: string | null;
          numero?: string;
          estado?: string;
          concepto?: string | null;
          fecha_emision?: string | null;
          fecha_vencimiento?: string | null;
          irpf_porcentaje?: number;
          irpf_importe?: number;
          updated_at?: string;
        };
      };
      factura_lineas: {
        Row: {
          id: string;
          factura_id: string;
          descripcion: string;
          cantidad: number;
          precio_unitario: number;
          iva_porcentaje: number;
          orden: number;
        };
        Insert: {
          factura_id: string;
          descripcion: string;
          cantidad?: number;
          precio_unitario?: number;
          iva_porcentaje?: number;
          orden?: number;
        };
        Update: {
          descripcion?: string;
          cantidad?: number;
          precio_unitario?: number;
          iva_porcentaje?: number;
          orden?: number;
        };
      };
      presupuestos: {
        Row: {
          id: string;
          user_id: string;
          cliente_id: string | null;
          numero: string;
          estado: string;
          fecha: string | null;
          concepto: string | null;
          base_imponible: number;
          porcentaje_impuesto: number;
          importe_impuesto: number;
          porcentaje_descuento: number;
          importe_descuento: number;
          total: number;
          emisor_id: string;
          propuesta: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          cliente_id?: string | null;
          numero: string;
          estado?: string;
          fecha?: string | null;
          concepto?: string | null;
          emisor_id?: string;
          propuesta?: Json;
        };
        Update: {
          cliente_id?: string | null;
          numero?: string;
          estado?: string;
          fecha?: string | null;
          concepto?: string | null;
          emisor_id?: string;
          propuesta?: Json;
          updated_at?: string;
        };
      };
      crm_uso_heartbeat: {
        Row: {
          id: string;
          user_id: string;
          at: string;
          path: string;
          focused: boolean;
          client: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          at?: string;
          path?: string;
          focused?: boolean;
          client?: string;
        };
        Update: {
          path?: string;
          focused?: boolean;
          client?: string;
        };
      };
      crm_uso_diario: {
        Row: {
          user_id: string;
          fecha: string;
          minutos_activos: number;
          primera_at: string | null;
          ultima_at: string | null;
          sesiones: number;
          acciones: Json;
          fichaje_ms: number;
          remote: boolean | null;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          fecha: string;
          minutos_activos?: number;
          primera_at?: string | null;
          ultima_at?: string | null;
          sesiones?: number;
          acciones?: Json;
          fichaje_ms?: number;
          remote?: boolean | null;
          updated_at?: string;
        };
        Update: {
          minutos_activos?: number;
          primera_at?: string | null;
          ultima_at?: string | null;
          sesiones?: number;
          acciones?: Json;
          fichaje_ms?: number;
          remote?: boolean | null;
          updated_at?: string;
        };
      };
      crm_uso_evento: {
        Row: {
          id: string;
          user_id: string;
          at: string;
          tipo: string;
          path: string;
          detalle: string | null;
          meta: Json;
        };
        Insert: {
          id?: string;
          user_id: string;
          at?: string;
          tipo: string;
          path?: string;
          detalle?: string | null;
          meta?: Json;
        };
        Update: {
          tipo?: string;
          path?: string;
          detalle?: string | null;
          meta?: Json;
        };
      };
      creatividades: {
        Row: {
          id: string;
          propiedad_id: string;
          autor_id: string;
          estado: Json;
          objetivo: string;
          plantilla: string;
          archivos: Json;
          texto_publicacion: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          propiedad_id: string;
          autor_id: string;
          estado: Json;
          objetivo: string;
          plantilla: string;
          archivos?: Json;
          texto_publicacion?: string | null;
        };
        Update: {
          estado?: Json;
          objetivo?: string;
          plantilla?: string;
          archivos?: Json;
          texto_publicacion?: string | null;
          updated_at?: string;
        };
      };
      propiedades: {
        Row: {
          id: string;
          user_id: string;
          ofertante_id: string | null;
          titulo: string | null;
          direccion: string | null;
          codigo_postal: string | null;
          localidad: string | null;
          tipo_operacion: string;
          precio_venta: number | null;
          precio_alquiler: number | null;
          superficie_m2: number | null;
          habitaciones: number | null;
          estado: string;
          notas: string | null;
          referencia: string | null;
          tipo_inmueble: string | null;
          tipologia: string | null;
          banos: number | null;
          aseos: number | null;
          planta: string | null;
          ascensor: boolean | null;
          garaje: boolean | null;
          terraza: boolean | null;
          exterior: boolean | null;
          anio_construccion: number | null;
          superficie_util: number | null;
          superficie_construida: number | null;
          superficie_parcela: number | null;
          referencia_catastral: string | null;
          lat: number | null;
          lng: number | null;
          descripcion: string | null;
          video_url: string | null;
          tour_url: string | null;
          comercial_id: string | null;
          publicado: boolean;
          publicar_web: boolean;
          publicar_idealista: boolean;
          publicar_redes: boolean;
          certificado_energetico: string | null;
          idealista_tipo: string | null;
          idealista_visibilidad_direccion: string;
          idealista_codigo: string | null;
          idealista_sync_estado: string | null;
          idealista_sync_error: string | null;
          idealista_synced_at: string | null;
          idealista_anuncios: Record<string, string> | null;
          origen: string;
          created_at: string;
          updated_at: string;
          deleted_at: string | null;
          deleted_by: string | null;
          captado_por: string | null;
          captado_conjunto: boolean;
        };
        Insert: {
          user_id: string;
          ofertante_id?: string | null;
          titulo?: string | null;
          direccion?: string | null;
          codigo_postal?: string | null;
          localidad?: string | null;
          tipo_operacion?: string;
          precio_venta?: number | null;
          precio_alquiler?: number | null;
          superficie_m2?: number | null;
          habitaciones?: number | null;
          estado?: string;
          notas?: string | null;
          referencia?: string | null;
          tipo_inmueble?: string | null;
          tipologia?: string | null;
          banos?: number | null;
          aseos?: number | null;
          planta?: string | null;
          ascensor?: boolean | null;
          garaje?: boolean | null;
          terraza?: boolean | null;
          exterior?: boolean | null;
          anio_construccion?: number | null;
          superficie_util?: number | null;
          superficie_construida?: number | null;
          superficie_parcela?: number | null;
          referencia_catastral?: string | null;
          descripcion?: string | null;
          video_url?: string | null;
          tour_url?: string | null;
          comercial_id?: string | null;
          publicado?: boolean;
          publicar_web?: boolean;
          publicar_idealista?: boolean;
          publicar_redes?: boolean;
          certificado_energetico?: string | null;
          idealista_tipo?: string | null;
          idealista_visibilidad_direccion?: string;
          idealista_codigo?: string | null;
          idealista_sync_estado?: string | null;
          idealista_sync_error?: string | null;
          idealista_synced_at?: string | null;
          idealista_anuncios?: Record<string, string> | null;
          origen?: string;
          deleted_at?: string | null;
          deleted_by?: string | null;
          captado_por?: string | null;
          captado_conjunto?: boolean;
        };
        Update: {
          ofertante_id?: string | null;
          titulo?: string | null;
          direccion?: string | null;
          codigo_postal?: string | null;
          localidad?: string | null;
          tipo_operacion?: string;
          precio_venta?: number | null;
          precio_alquiler?: number | null;
          superficie_m2?: number | null;
          habitaciones?: number | null;
          estado?: string;
          notas?: string | null;
          referencia?: string | null;
          tipo_inmueble?: string | null;
          tipologia?: string | null;
          banos?: number | null;
          aseos?: number | null;
          planta?: string | null;
          ascensor?: boolean | null;
          garaje?: boolean | null;
          terraza?: boolean | null;
          exterior?: boolean | null;
          anio_construccion?: number | null;
          superficie_util?: number | null;
          superficie_construida?: number | null;
          superficie_parcela?: number | null;
          referencia_catastral?: string | null;
          descripcion?: string | null;
          video_url?: string | null;
          tour_url?: string | null;
          comercial_id?: string | null;
          publicado?: boolean;
          publicar_web?: boolean;
          publicar_idealista?: boolean;
          publicar_redes?: boolean;
          certificado_energetico?: string | null;
          idealista_tipo?: string | null;
          idealista_visibilidad_direccion?: string;
          idealista_codigo?: string | null;
          idealista_sync_estado?: string | null;
          idealista_sync_error?: string | null;
          idealista_synced_at?: string | null;
          idealista_anuncios?: Record<string, string> | null;
          origen?: string;
          updated_at?: string;
          deleted_at?: string | null;
          deleted_by?: string | null;
          captado_por?: string | null;
          captado_conjunto?: boolean;
        };
      };
      presupuesto_lineas: {
        Row: {
          id: string;
          presupuesto_id: string;
          descripcion: string;
          cantidad: number;
          precio_unitario: number;
          orden: number;
          unidad: string;
          capitulo: string | null;
        };
        Insert: {
          presupuesto_id: string;
          descripcion: string;
          cantidad?: number;
          precio_unitario?: number;
          orden?: number;
          unidad?: string;
          capitulo?: string | null;
        };
        Update: {
          descripcion?: string;
          cantidad?: number;
          precio_unitario?: number;
          orden?: number;
          unidad?: string;
          capitulo?: string | null;
        };
      };
      pagos: {
        Row: {
          id: string;
          factura_id: string;
          user_id: string;
          importe: number;
          fecha: string;
          metodo_pago: string | null;
          notas: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          factura_id: string;
          user_id: string;
          importe: number;
          fecha?: string;
          metodo_pago?: string | null;
          notas?: string | null;
        };
        Update: {
          importe?: number;
          fecha?: string;
          metodo_pago?: string | null;
          notas?: string | null;
          updated_at?: string;
        };
      };
      emisores_presupuesto: {
        Row: {
          id: string;
          slug: "rehabinco" | "garal";
          nombre_corto: string;
          razon_social: string;
          nif: string;
          direccion: string;
          codigo_postal: string;
          localidad: string;
          provincia: string;
          telefono: string | null;
          email: string | null;
          iban: string | null;
          numero_cuenta_bancaria: string | null;
          logo_url: string | null;
          activo: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          slug: "rehabinco" | "garal";
          nombre_corto: string;
          razon_social?: string;
          nif?: string;
          direccion?: string;
          codigo_postal?: string;
          localidad?: string;
          provincia?: string;
          telefono?: string | null;
          email?: string | null;
          iban?: string | null;
          numero_cuenta_bancaria?: string | null;
          logo_url?: string | null;
          activo?: boolean;
        };
        Update: {
          slug?: "rehabinco" | "garal";
          nombre_corto?: string;
          razon_social?: string;
          nif?: string;
          direccion?: string;
          codigo_postal?: string;
          localidad?: string;
          provincia?: string;
          telefono?: string | null;
          email?: string | null;
          iban?: string | null;
          numero_cuenta_bancaria?: string | null;
          logo_url?: string | null;
          activo?: boolean;
          updated_at?: string;
        };
      };
      empresa_facturacion: {
        Row: {
          id: number;
          razon_social: string;
          nif: string;
          direccion: string;
          codigo_postal: string;
          localidad: string;
          provincia: string;
          telefono: string | null;
          email: string | null;
          iban: string | null;
          numero_cuenta_bancaria: string | null;
          logo_url: string | null;
          updated_at: string | null;
        };
        Insert: {
          id?: number;
          razon_social?: string;
          nif?: string;
          direccion?: string;
          codigo_postal?: string;
          localidad?: string;
          provincia?: string;
          telefono?: string | null;
          email?: string | null;
          iban?: string | null;
          numero_cuenta_bancaria?: string | null;
          logo_url?: string | null;
        };
        Update: {
          razon_social?: string;
          nif?: string;
          direccion?: string;
          codigo_postal?: string;
          localidad?: string;
          provincia?: string;
          telefono?: string | null;
          email?: string | null;
          iban?: string | null;
          numero_cuenta_bancaria?: string | null;
          logo_url?: string | null;
        };
      };
      partes_visita: {
        Row: {
          id: string;
          user_id: string;
          token: string;
          estado: "borrador" | "pendiente_firma" | "firmado";
          visitante_nombre: string | null;
          visitante_documento: string | null;
          visitante_telefono: string | null;
          visitante_email: string | null;
          inmueble_direccion: string | null;
          inmueble_referencia: string | null;
          fecha_visita: string | null;
          hora_visita: string | null;
          hora_fin: string | null;
          calidad: "comprador" | "arrendatario";
          agente_nombre: string | null;
          observaciones: string | null;
          lugar_firma: string;
          firma_visitante: string | null;
          firma_agente: string | null;
          firmado_en: string | null;
          propiedad_id: string | null;
          cliente_id: string | null;
          comercial_id: string | null;
          cita_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          token?: string;
          estado?: "borrador" | "pendiente_firma" | "firmado";
          visitante_nombre?: string | null;
          visitante_documento?: string | null;
          visitante_telefono?: string | null;
          visitante_email?: string | null;
          inmueble_direccion?: string | null;
          inmueble_referencia?: string | null;
          fecha_visita?: string | null;
          hora_visita?: string | null;
          hora_fin?: string | null;
          calidad?: "comprador" | "arrendatario";
          agente_nombre?: string | null;
          observaciones?: string | null;
          lugar_firma?: string;
          firma_visitante?: string | null;
          firma_agente?: string | null;
          firmado_en?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          comercial_id?: string | null;
          cita_id?: string | null;
        };
        Update: {
          estado?: "borrador" | "pendiente_firma" | "firmado";
          visitante_nombre?: string | null;
          visitante_documento?: string | null;
          visitante_telefono?: string | null;
          visitante_email?: string | null;
          inmueble_direccion?: string | null;
          inmueble_referencia?: string | null;
          fecha_visita?: string | null;
          hora_visita?: string | null;
          hora_fin?: string | null;
          calidad?: "comprador" | "arrendatario";
          agente_nombre?: string | null;
          observaciones?: string | null;
          lugar_firma?: string;
          firma_visitante?: string | null;
          firma_agente?: string | null;
          firmado_en?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          comercial_id?: string | null;
          cita_id?: string | null;
          updated_at?: string;
        };
      };
      contratos_arras: {
        Row: {
          id: string;
          user_id: string;
          comercial_id: string | null;
          propiedad_id: string | null;
          cliente_id: string | null;
          estado: "borrador" | "cerrado";
          lugar: string;
          fecha: string | null;
          vendedores: Json;
          compradores: Json;
          finca_descripcion: string | null;
          finca_anejos: string | null;
          registro_libro: string | null;
          registro_folio: string | null;
          registro_finca: string | null;
          registro_numero: string | null;
          precio: number | null;
          arras: number | null;
          cuenta_vendedora: string | null;
          plazo_escritura_dias: number | null;
          incluye_anejos: boolean;
          hay_hipoteca: boolean;
          observaciones: string | null;
          clausulas_personalizadas: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          comercial_id?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          estado?: "borrador" | "cerrado";
          lugar?: string;
          fecha?: string | null;
          vendedores?: Json;
          compradores?: Json;
          finca_descripcion?: string | null;
          finca_anejos?: string | null;
          registro_libro?: string | null;
          registro_folio?: string | null;
          registro_finca?: string | null;
          registro_numero?: string | null;
          precio?: number | null;
          arras?: number | null;
          cuenta_vendedora?: string | null;
          plazo_escritura_dias?: number | null;
          incluye_anejos?: boolean;
          hay_hipoteca?: boolean;
          observaciones?: string | null;
          clausulas_personalizadas?: Json;
        };
        Update: {
          comercial_id?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          estado?: "borrador" | "cerrado";
          lugar?: string;
          fecha?: string | null;
          vendedores?: Json;
          compradores?: Json;
          finca_descripcion?: string | null;
          finca_anejos?: string | null;
          registro_libro?: string | null;
          registro_folio?: string | null;
          registro_finca?: string | null;
          registro_numero?: string | null;
          precio?: number | null;
          arras?: number | null;
          cuenta_vendedora?: string | null;
          plazo_escritura_dias?: number | null;
          incluye_anejos?: boolean;
          hay_hipoteca?: boolean;
          observaciones?: string | null;
          clausulas_personalizadas?: Json;
          updated_at?: string;
        };
      };
      hojas_encargo_honorarios: {
        Row: {
          id: string;
          user_id: string;
          comercial_id: string | null;
          propiedad_id: string | null;
          cliente_id: string | null;
          estado: "borrador" | "cerrado";
          lugar: string;
          fecha: string | null;
          cliente_nombre: string | null;
          cliente_dni: string | null;
          cliente_calidad: string | null;
          inmueble_descripcion: string | null;
          honorarios_porcentaje: number;
          honorarios_minimo: number;
          reparto_propiedad_pct: number;
          reparto_agencia_pct: number;
          clausulas_personalizadas: Json;
          deleted_at: string | null;
          deleted_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          comercial_id?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          estado?: "borrador" | "cerrado";
          lugar?: string;
          fecha?: string | null;
          cliente_nombre?: string | null;
          cliente_dni?: string | null;
          cliente_calidad?: string | null;
          inmueble_descripcion?: string | null;
          honorarios_porcentaje?: number;
          honorarios_minimo?: number;
          reparto_propiedad_pct?: number;
          reparto_agencia_pct?: number;
          clausulas_personalizadas?: Json;
          deleted_at?: string | null;
          deleted_by?: string | null;
        };
        Update: {
          comercial_id?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          estado?: "borrador" | "cerrado";
          lugar?: string;
          fecha?: string | null;
          cliente_nombre?: string | null;
          cliente_dni?: string | null;
          cliente_calidad?: string | null;
          inmueble_descripcion?: string | null;
          honorarios_porcentaje?: number;
          honorarios_minimo?: number;
          reparto_propiedad_pct?: number;
          reparto_agencia_pct?: number;
          clausulas_personalizadas?: Json;
          deleted_at?: string | null;
          deleted_by?: string | null;
          updated_at?: string;
        };
      };
      hojas_encargo_exclusiva: {
        Row: {
          id: string;
          user_id: string;
          comercial_id: string | null;
          propiedad_id: string | null;
          cliente_id: string | null;
          estado: "borrador" | "cerrado";
          lugar: string;
          fecha: string | null;
          cliente_nombre: string | null;
          cliente_dni: string | null;
          cliente_calidad: string | null;
          inmueble_descripcion: string | null;
          plazo_meses: number;
          precio_venta: number | null;
          honorarios_porcentaje: number;
          honorarios_minimo: number;
          reparto_propiedad_pct: number;
          reparto_agencia_pct: number;
          clausulas_personalizadas: Json;
          deleted_at: string | null;
          deleted_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          comercial_id?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          estado?: "borrador" | "cerrado";
          lugar?: string;
          fecha?: string | null;
          cliente_nombre?: string | null;
          cliente_dni?: string | null;
          cliente_calidad?: string | null;
          inmueble_descripcion?: string | null;
          plazo_meses?: number;
          precio_venta?: number | null;
          honorarios_porcentaje?: number;
          honorarios_minimo?: number;
          reparto_propiedad_pct?: number;
          reparto_agencia_pct?: number;
          clausulas_personalizadas?: Json;
          deleted_at?: string | null;
          deleted_by?: string | null;
        };
        Update: {
          comercial_id?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          estado?: "borrador" | "cerrado";
          lugar?: string;
          fecha?: string | null;
          cliente_nombre?: string | null;
          cliente_dni?: string | null;
          cliente_calidad?: string | null;
          inmueble_descripcion?: string | null;
          plazo_meses?: number;
          precio_venta?: number | null;
          honorarios_porcentaje?: number;
          honorarios_minimo?: number;
          reparto_propiedad_pct?: number;
          reparto_agencia_pct?: number;
          clausulas_personalizadas?: Json;
          deleted_at?: string | null;
          deleted_by?: string | null;
          updated_at?: string;
        };
      };
      contratos_pago_aplazado: {
        Row: {
          id: string;
          user_id: string;
          comercial_id: string | null;
          propiedad_id: string | null;
          cliente_id: string | null;
          estado: "borrador" | "cerrado";
          lugar: string;
          fecha: string | null;
          vendedores: Json;
          compradores: Json;
          finca_descripcion: string | null;
          titulo_adquisicion: string | null;
          precio: number | null;
          pago_inicial: number | null;
          cuota_mensual: number | null;
          cuota_desde: string | null;
          cuenta_vendedora: string | null;
          plazo_escritura: string | null;
          plazo_posesion: string | null;
          penalizacion_mensual: number | null;
          clausulas_personalizadas: Json;
          deleted_at: string | null;
          deleted_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          comercial_id?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          estado?: "borrador" | "cerrado";
          lugar?: string;
          fecha?: string | null;
          vendedores?: Json;
          compradores?: Json;
          finca_descripcion?: string | null;
          titulo_adquisicion?: string | null;
          precio?: number | null;
          pago_inicial?: number | null;
          cuota_mensual?: number | null;
          cuota_desde?: string | null;
          cuenta_vendedora?: string | null;
          plazo_escritura?: string | null;
          plazo_posesion?: string | null;
          penalizacion_mensual?: number | null;
          clausulas_personalizadas?: Json;
          deleted_at?: string | null;
          deleted_by?: string | null;
        };
        Update: {
          comercial_id?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          estado?: "borrador" | "cerrado";
          lugar?: string;
          fecha?: string | null;
          vendedores?: Json;
          compradores?: Json;
          finca_descripcion?: string | null;
          titulo_adquisicion?: string | null;
          precio?: number | null;
          pago_inicial?: number | null;
          cuota_mensual?: number | null;
          cuota_desde?: string | null;
          cuenta_vendedora?: string | null;
          plazo_escritura?: string | null;
          plazo_posesion?: string | null;
          penalizacion_mensual?: number | null;
          clausulas_personalizadas?: Json;
          deleted_at?: string | null;
          deleted_by?: string | null;
          updated_at?: string;
        };
      };
      contratos_arrendamiento: {
        Row: {
          id: string;
          user_id: string;
          comercial_id: string | null;
          propiedad_id: string | null;
          cliente_id: string | null;
          estado: "borrador" | "cerrado";
          lugar: string;
          fecha: string | null;
          arrendadores: Json;
          arrendatarios: Json;
          vivienda_direccion: string | null;
          referencia_catastral: string | null;
          fecha_inicio: string | null;
          fecha_fin: string | null;
          renta_anual: number | null;
          renta_mensual: number | null;
          cuenta_arrendadora: string | null;
          fianza: number | null;
          renta_periodo_texto: string | null;
          seguro_importe: number | null;
          clausulas_personalizadas: Json;
          deleted_at: string | null;
          deleted_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          comercial_id?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          estado?: "borrador" | "cerrado";
          lugar?: string;
          fecha?: string | null;
          arrendadores?: Json;
          arrendatarios?: Json;
          vivienda_direccion?: string | null;
          referencia_catastral?: string | null;
          fecha_inicio?: string | null;
          fecha_fin?: string | null;
          renta_anual?: number | null;
          renta_mensual?: number | null;
          cuenta_arrendadora?: string | null;
          fianza?: number | null;
          renta_periodo_texto?: string | null;
          seguro_importe?: number | null;
          clausulas_personalizadas?: Json;
          deleted_at?: string | null;
          deleted_by?: string | null;
        };
        Update: {
          comercial_id?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          estado?: "borrador" | "cerrado";
          lugar?: string;
          fecha?: string | null;
          arrendadores?: Json;
          arrendatarios?: Json;
          vivienda_direccion?: string | null;
          referencia_catastral?: string | null;
          fecha_inicio?: string | null;
          fecha_fin?: string | null;
          renta_anual?: number | null;
          renta_mensual?: number | null;
          cuenta_arrendadora?: string | null;
          fianza?: number | null;
          renta_periodo_texto?: string | null;
          seguro_importe?: number | null;
          clausulas_personalizadas?: Json;
          deleted_at?: string | null;
          deleted_by?: string | null;
          updated_at?: string;
        };
      };
      inmueble_media: {
        Row: {
          id: string;
          propiedad_id: string;
          user_id: string;
          tipo: "foto" | "video" | "plano" | "retocada" | "publicacion";
          path: string;
          url: string;
          orden: number;
          portada: boolean;
          origen_id: string | null;
          retoque: string | null;
          created_at: string;
        };
        Insert: {
          propiedad_id: string;
          user_id: string;
          tipo?: "foto" | "video" | "plano" | "retocada" | "publicacion";
          path: string;
          url: string;
          orden?: number;
          portada?: boolean;
          origen_id?: string | null;
          retoque?: string | null;
        };
        Update: {
          tipo?: "foto" | "video" | "plano" | "retocada" | "publicacion";
          path?: string;
          url?: string;
          orden?: number;
          portada?: boolean;
          origen_id?: string | null;
          retoque?: string | null;
        };
      };
      inmueble_documentos: {
        Row: {
          id: string;
          propiedad_id: string;
          user_id: string;
          tipo: string;
          nombre: string;
          path: string;
          created_at: string;
        };
        Insert: {
          propiedad_id: string;
          user_id: string;
          tipo?: string;
          nombre: string;
          path: string;
        };
        Update: {
          tipo?: string;
          nombre?: string;
          path?: string;
        };
      };
      catastro_explorer_pipeline: {
        Row: {
          finca_reference: string;
          estado: string;
          proxima_accion: string | null;
          proxima_accion_en: string | null;
          cliente_id: string | null;
          updated_by: string | null;
          updated_at: string;
        };
        Insert: {
          finca_reference: string;
          estado?: string;
          proxima_accion?: string | null;
          proxima_accion_en?: string | null;
          cliente_id?: string | null;
          updated_by?: string | null;
          updated_at?: string;
        };
        Update: {
          estado?: string;
          proxima_accion?: string | null;
          proxima_accion_en?: string | null;
          cliente_id?: string | null;
          updated_by?: string | null;
          updated_at?: string;
        };
      };
      catastro_explorer_actividad: {
        Row: {
          id: string;
          finca_reference: string;
          actor_id: string | null;
          tipo: string;
          detalle: string | null;
          payload: Json;
          created_at: string;
        };
        Insert: {
          finca_reference: string;
          actor_id?: string | null;
          tipo: string;
          detalle?: string | null;
          payload?: Json;
        };
        Update: {
          tipo?: string;
          detalle?: string | null;
          payload?: Json;
        };
      };
      captacion_encargos: {
        Row: {
          id: string;
          asignado_a: string;
          asignado_por: string | null;
          origen: string;
          finca_reference: string | null;
          calle: string;
          numero: string;
          municipio: string;
          tipo_uso: string | null;
          operacion: string;
          contacto_nombre: string | null;
          telefono: string | null;
          email: string | null;
          estado: string;
          proxima_accion: string | null;
          proxima_accion_en: string | null;
          resultado: string | null;
          notas_revision: string | null;
          requiere_confirmacion: boolean;
          prioridad: string | null;
          posible_duplicado: boolean;
          fila_origen: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          asignado_a: string;
          asignado_por?: string | null;
          origen: string;
          finca_reference?: string | null;
          calle?: string;
          numero?: string;
          municipio?: string;
          tipo_uso?: string | null;
          operacion?: string;
          contacto_nombre?: string | null;
          telefono?: string | null;
          email?: string | null;
          estado?: string;
          proxima_accion?: string | null;
          proxima_accion_en?: string | null;
          resultado?: string | null;
          notas_revision?: string | null;
          requiere_confirmacion?: boolean;
          prioridad?: string | null;
          posible_duplicado?: boolean;
          fila_origen?: Json;
        };
        Update: {
          asignado_a?: string;
          asignado_por?: string | null;
          origen?: string;
          finca_reference?: string | null;
          calle?: string;
          numero?: string;
          municipio?: string;
          tipo_uso?: string | null;
          operacion?: string;
          contacto_nombre?: string | null;
          telefono?: string | null;
          email?: string | null;
          estado?: string;
          proxima_accion?: string | null;
          proxima_accion_en?: string | null;
          resultado?: string | null;
          notas_revision?: string | null;
          requiere_confirmacion?: boolean;
          prioridad?: string | null;
          posible_duplicado?: boolean;
          fila_origen?: Json;
          updated_at?: string;
        };
      };
      captacion_encargo_actividad: {
        Row: {
          id: string;
          encargo_id: string;
          actor_id: string | null;
          tipo: string;
          detalle: string | null;
          payload: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          encargo_id: string;
          actor_id?: string | null;
          tipo: string;
          detalle?: string | null;
          payload?: Json;
        };
        Update: {
          tipo?: string;
          detalle?: string | null;
          payload?: Json;
        };
      };
      propiedad_captadores: {
        Row: {
          propiedad_id: string;
          profile_id: string;
        };
        Insert: {
          propiedad_id: string;
          profile_id: string;
        };
        Update: {
          propiedad_id?: string;
          profile_id?: string;
        };
      };
      demandas: {
        Row: {
          id: string;
          cliente_id: string;
          comercial_id: string;
          tipo_operacion: string;
          tipos_inmueble: string[];
          zonas: string[];
          presupuesto_min: number | null;
          presupuesto_max: number | null;
          superficie_min: number | null;
          superficie_max: number | null;
          habitaciones_min: number | null;
          banos_min: number | null;
          requisitos: string | null;
          estado: string;
          origen: string | null;
          asignacion_auto: boolean;
          asignacion_casi: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          cliente_id: string;
          comercial_id: string;
          tipo_operacion?: string;
          tipos_inmueble?: string[];
          zonas?: string[];
          presupuesto_min?: number | null;
          presupuesto_max?: number | null;
          superficie_min?: number | null;
          superficie_max?: number | null;
          habitaciones_min?: number | null;
          banos_min?: number | null;
          requisitos?: string | null;
          estado?: string;
          origen?: string | null;
          asignacion_auto?: boolean;
          asignacion_casi?: boolean;
        };
        Update: {
          cliente_id?: string;
          comercial_id?: string;
          tipo_operacion?: string;
          tipos_inmueble?: string[];
          zonas?: string[];
          presupuesto_min?: number | null;
          presupuesto_max?: number | null;
          superficie_min?: number | null;
          superficie_max?: number | null;
          habitaciones_min?: number | null;
          banos_min?: number | null;
          requisitos?: string | null;
          estado?: string;
          origen?: string | null;
          asignacion_auto?: boolean;
          asignacion_casi?: boolean;
          updated_at?: string;
        };
      };
      demanda_inmuebles: {
        Row: {
          id: string;
          demanda_id: string;
          propiedad_id: string;
          origen: string;
          puntuacion: number;
          estado: string;
          notas: string | null;
          created_at: string;
        };
        Insert: {
          demanda_id: string;
          propiedad_id: string;
          origen?: string;
          puntuacion?: number;
          estado?: string;
          notas?: string | null;
        };
        Update: {
          origen?: string;
          puntuacion?: number;
          estado?: string;
          notas?: string | null;
        };
      };
      citas: {
        Row: {
          id: string;
          comercial_id: string;
          tipo: string;
          titulo: string;
          empieza: string;
          termina: string;
          propiedad_id: string | null;
          cliente_id: string | null;
          clientes_extra_ids: string[];
          demanda_id: string | null;
          finca_reference: string | null;
          lugar: string | null;
          notas: string | null;
          tarea_id: string | null;
          estado: string;
          created_at: string;
        };
        Insert: {
          comercial_id: string;
          tipo?: string;
          titulo: string;
          empieza: string;
          termina: string;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          clientes_extra_ids?: string[];
          demanda_id?: string | null;
          finca_reference?: string | null;
          lugar?: string | null;
          notas?: string | null;
          tarea_id?: string | null;
          estado?: string;
        };
        Update: {
          comercial_id?: string;
          tipo?: string;
          titulo?: string;
          empieza?: string;
          termina?: string;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          clientes_extra_ids?: string[];
          demanda_id?: string | null;
          finca_reference?: string | null;
          lugar?: string | null;
          notas?: string | null;
          tarea_id?: string | null;
          estado?: string;
        };
      };
      tareas: {
        Row: {
          id: string;
          comercial_id: string;
          creado_por: string;
          mencionados: string[];
          titulo: string;
          vence: string | null;
          estado: string;
          finca_reference: string | null;
          propiedad_id: string | null;
          cliente_id: string | null;
          demanda_id: string | null;
          cita_id: string | null;
          hora?: string | null;
          parte_visita_id?: string | null;
          created_at: string;
        };
        Insert: {
          comercial_id: string;
          creado_por?: string;
          mencionados?: string[];
          titulo: string;
          vence?: string | null;
          hora?: string | null;
          estado?: string;
          finca_reference?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          demanda_id?: string | null;
          cita_id?: string | null;
          parte_visita_id?: string | null;
        };
        Update: {
          titulo?: string;
          vence?: string | null;
          hora?: string | null;
          estado?: string;
          finca_reference?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          demanda_id?: string | null;
          cita_id?: string | null;
          comercial_id?: string;
          mencionados?: string[];
          parte_visita_id?: string | null;
        };
      };
      tareas_actividad: {
        Row: {
          id: string;
          tarea_id: string;
          actor_id: string | null;
          tipo: string;
          texto: string;
          mencionados: string[];
          created_at: string;
        };
        Insert: {
          tarea_id: string;
          actor_id?: string | null;
          tipo?: string;
          texto: string;
          mencionados?: string[];
          created_at?: string;
        };
        Update: {
          texto?: string;
          tipo?: string;
        };
      };
      captacion_alertas: {
        Row: {
          id: string;
          nombre: string;
          portales: string[];
          zonas: string[];
          center_lat: number | null;
          center_lng: number | null;
          radio_m: number;
          operacion: string;
          tipo: string | null;
          precio_max: number | null;
          m2_min: number | null;
          solo_particulares: boolean;
          frecuencia: string;
          activa: boolean;
          comercial_id: string | null;
          created_by: string;
          last_sync_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          nombre: string;
          portales?: string[];
          zonas?: string[];
          center_lat?: number | null;
          center_lng?: number | null;
          radio_m?: number;
          operacion?: string;
          tipo?: string | null;
          precio_max?: number | null;
          m2_min?: number | null;
          solo_particulares?: boolean;
          frecuencia?: string;
          activa?: boolean;
          comercial_id?: string | null;
          created_by: string;
        };
        Update: {
          nombre?: string;
          portales?: string[];
          zonas?: string[];
          activa?: boolean;
          comercial_id?: string | null;
          last_sync_at?: string | null;
          updated_at?: string;
        };
      };
      captacion_anuncios: {
        Row: {
          id: string;
          fuente: string;
          externo_id: string;
          url: string | null;
          titulo: string;
          descripcion: string | null;
          operacion: string;
          tipo: string | null;
          anunciante: string;
          precio: number | null;
          precio_anterior: number | null;
          superficie: number | null;
          habitaciones: number | null;
          banos: number | null;
          direccion: string | null;
          zona: string | null;
          municipio: string | null;
          codigo_postal: string | null;
          lat: number | null;
          lng: number | null;
          thumb: string | null;
          n_fotos: number | null;
          fotos: Json;
          contacto_nombre: string | null;
          contacto_telefono: string | null;
          contacto_clave: string | null;
          tags: string[];
          alerta_id: string | null;
          fase: string;
          comercial_id: string | null;
          proxima_accion: string | null;
          propiedad_id: string | null;
          cliente_id: string | null;
          publicado_en: string | null;
          visto_en: string;
          desaparecido_en: string | null;
          raw: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          fuente: string;
          externo_id: string;
          url?: string | null;
          titulo: string;
          descripcion?: string | null;
          operacion?: string;
          tipo?: string | null;
          anunciante?: string;
          precio?: number | null;
          precio_anterior?: number | null;
          superficie?: number | null;
          habitaciones?: number | null;
          banos?: number | null;
          direccion?: string | null;
          zona?: string | null;
          municipio?: string | null;
          codigo_postal?: string | null;
          lat?: number | null;
          lng?: number | null;
          thumb?: string | null;
          n_fotos?: number | null;
          fotos?: Json;
          contacto_nombre?: string | null;
          contacto_telefono?: string | null;
          contacto_clave?: string | null;
          tags?: string[];
          alerta_id?: string | null;
          fase?: string;
          comercial_id?: string | null;
          proxima_accion?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          publicado_en?: string | null;
          visto_en?: string;
          desaparecido_en?: string | null;
          raw?: Json;
        };
        Update: {
          url?: string | null;
          titulo?: string;
          precio?: number | null;
          precio_anterior?: number | null;
          tags?: string[];
          fase?: string;
          comercial_id?: string | null;
          proxima_accion?: string | null;
          propiedad_id?: string | null;
          cliente_id?: string | null;
          visto_en?: string;
          desaparecido_en?: string | null;
          updated_at?: string;
          raw?: Json;
        };
      };
      captacion_anuncios_actividad: {
        Row: {
          id: string;
          anuncio_id: string;
          actor_id: string | null;
          tipo: string;
          detalle: string | null;
          payload: Json;
          created_at: string;
        };
        Insert: {
          anuncio_id: string;
          actor_id?: string | null;
          tipo: string;
          detalle?: string | null;
          payload?: Json;
        };
        Update: {
          detalle?: string | null;
        };
      };
      captacion_notificaciones: {
        Row: {
          id: string;
          user_id: string;
          tipo: string;
          titulo: string;
          detalle: string | null;
          anuncio_id: string | null;
          leida: boolean;
          created_at: string;
        };
        Insert: {
          user_id: string;
          tipo: string;
          titulo: string;
          detalle?: string | null;
          anuncio_id?: string | null;
          leida?: boolean;
        };
        Update: {
          leida?: boolean;
        };
      };
      captacion_notif_prefs: {
        Row: {
          user_id: string;
          nuevos: boolean;
          bajada: boolean;
          retirado: boolean;
          telefono_repite: boolean;
          sin_mover: boolean;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          nuevos?: boolean;
          bajada?: boolean;
          retirado?: boolean;
          telefono_repite?: boolean;
          sin_mover?: boolean;
          updated_at?: string;
        };
        Update: {
          nuevos?: boolean;
          bajada?: boolean;
          retirado?: boolean;
          telefono_repite?: boolean;
          sin_mover?: boolean;
          updated_at?: string;
        };
      };
      captacion_portales_credenciales: {
        Row: {
          portal: string;
          api_key: string | null;
          api_secret: string | null;
          extra: Json;
          updated_at: string;
          updated_by: string | null;
        };
        Insert: {
          portal: string;
          api_key?: string | null;
          api_secret?: string | null;
          extra?: Json;
          updated_at?: string;
          updated_by?: string | null;
        };
        Update: {
          api_key?: string | null;
          api_secret?: string | null;
          extra?: Json;
          updated_at?: string;
          updated_by?: string | null;
        };
      };
      crm_aviso_prefs: {
        Row: {
          user_id: string;
          visitas: boolean;
          recordatorios: boolean;
          agenda: boolean;
          tareas_hoy: boolean;
          tareas_vencidas: boolean;
          menciones: boolean;
          partes: boolean;
          encargos: boolean;
          estudio: boolean;
          inmuebles: boolean;
          hora_diaria: number;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          visitas?: boolean;
          recordatorios?: boolean;
          agenda?: boolean;
          tareas_hoy?: boolean;
          tareas_vencidas?: boolean;
          menciones?: boolean;
          partes?: boolean;
          encargos?: boolean;
          estudio?: boolean;
          inmuebles?: boolean;
          hora_diaria?: number;
          updated_at?: string;
        };
        Update: {
          visitas?: boolean;
          recordatorios?: boolean;
          agenda?: boolean;
          tareas_hoy?: boolean;
          tareas_vencidas?: boolean;
          menciones?: boolean;
          partes?: boolean;
          encargos?: boolean;
          estudio?: boolean;
          inmuebles?: boolean;
          hora_diaria?: number;
          updated_at?: string;
        };
      };
      estudio_revisiones: {
        Row: {
          id: string;
          propiedad_id: string;
          autor_id: string;
          nota: string;
          formato: string;
          publicacion: Json;
          estado: string;
          motivo: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          propiedad_id: string;
          autor_id: string;
          nota?: string;
          formato: string;
          publicacion: Json;
          estado?: string;
          motivo?: string;
          created_at?: string;
        };
        Update: {
          nota?: string;
          formato?: string;
          publicacion?: Json;
          estado?: string;
          motivo?: string;
        };
      };
      crm_aviso_seguir: {
        Row: {
          user_id: string;
          seguido_id: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          seguido_id: string;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          seguido_id?: string;
          created_at?: string;
        };
      };
      crm_push_subs: {
        Row: {
          id: string;
          user_id: string;
          endpoint: string;
          p256dh: string;
          auth: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          endpoint: string;
          p256dh: string;
          auth: string;
        };
        Update: {
          endpoint?: string;
          p256dh?: string;
          auth?: string;
        };
      };
      crm_avisos: {
        Row: {
          id: string;
          user_id: string;
          clave: string;
          titulo: string;
          cuerpo: string | null;
          url: string | null;
          leida: boolean;
          created_at: string;
        };
        Insert: {
          user_id: string;
          clave: string;
          titulo: string;
          cuerpo?: string | null;
          url?: string | null;
          leida?: boolean;
        };
        Update: {
          leida?: boolean;
        };
      };
      fichaje_centros: {
        Row: {
          id: string;
          name: string;
          address: string;
          lat: number;
          lng: number;
          radius_m: number;
          activo: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          name: string;
          address: string;
          lat: number;
          lng: number;
          radius_m?: number;
          activo?: boolean;
        };
        Update: {
          name?: string;
          address?: string;
          lat?: number;
          lng?: number;
          radius_m?: number;
          activo?: boolean;
        };
      };
      fichaje_festivos: {
        Row: { fecha: string; nombre: string };
        Insert: { fecha: string; nombre: string };
        Update: { nombre?: string };
      };
      fichaje_punches: {
        Row: {
          id: string;
          user_id: string;
          type: "in" | "out" | "pause_start" | "pause_end";
          at: string;
          client_at: string | null;
          mode: "office" | "remote";
          work_center_id: string | null;
          lat: number | null;
          lng: number | null;
          accuracy: number | null;
          source: string;
          client_id: string | null;
          superseded_by: string | null;
          sequence_ok: boolean;
          created_at: string;
        };
        Insert: {
          user_id: string;
          type: "in" | "out" | "pause_start" | "pause_end";
          at?: string;
          client_at?: string | null;
          mode: "office" | "remote";
          work_center_id?: string | null;
          lat?: number | null;
          lng?: number | null;
          accuracy?: number | null;
          source?: string;
          client_id?: string | null;
          superseded_by?: string | null;
          sequence_ok?: boolean;
        };
        Update: {
          superseded_by?: string | null;
        };
      };
      fichaje_corrections: {
        Row: {
          id: string;
          user_id: string;
          date: string;
          type: "in" | "out" | "pause_start" | "pause_end";
          original_punch_id: string | null;
          proposed_at: string;
          reason: string;
          note: string | null;
          status: "pending" | "approved" | "rejected";
          requested_by: string;
          requested_at: string;
          resolved_by: string | null;
          resolved_at: string | null;
          resulting_punch_id: string | null;
        };
        Insert: {
          user_id: string;
          date: string;
          type: "in" | "out" | "pause_start" | "pause_end";
          original_punch_id?: string | null;
          proposed_at: string;
          reason: string;
          note?: string | null;
          status?: "pending" | "approved" | "rejected";
          requested_by: string;
          resolved_by?: string | null;
          resolved_at?: string | null;
          resulting_punch_id?: string | null;
        };
        Update: {
          status?: "pending" | "approved" | "rejected";
          resolved_by?: string | null;
          resolved_at?: string | null;
          resulting_punch_id?: string | null;
          note?: string | null;
        };
      };
      fichaje_monthly_summaries: {
        Row: {
          id: string;
          user_id: string;
          month: string;
          days: number;
          ordinary_min: number;
          extra_min: number;
          extra_compensation: "rest" | "pay" | null;
          remote_days: number;
          pdf_path: string | null;
          generated_at: string;
          signed_at: string | null;
          signature_ip: string | null;
          signature_ua: string | null;
        };
        Insert: {
          user_id: string;
          month: string;
          days?: number;
          ordinary_min?: number;
          extra_min?: number;
          extra_compensation?: "rest" | "pay" | null;
          remote_days?: number;
          pdf_path?: string | null;
          signed_at?: string | null;
          signature_ip?: string | null;
          signature_ua?: string | null;
        };
        Update: {
          days?: number;
          ordinary_min?: number;
          extra_min?: number;
          extra_compensation?: "rest" | "pay" | null;
          remote_days?: number;
          pdf_path?: string | null;
          signed_at?: string | null;
          signature_ip?: string | null;
          signature_ua?: string | null;
        };
      };
      fichaje_audit_log: {
        Row: {
          id: string;
          at: string;
          actor_id: string | null;
          actor_label: string;
          action: string;
          detail: string;
          origin: string;
          prev_hash: string | null;
          hash: string | null;
        };
        Insert: {
          actor_id?: string | null;
          actor_label?: string;
          action: string;
          detail?: string;
          origin?: string;
          prev_hash?: string | null;
          hash?: string | null;
        };
        Update: never;
      };
      fichaje_protocolo: {
        Row: {
          id: number;
          pdf_path: string | null;
          uploaded_at: string | null;
          uploaded_by: string | null;
        };
        Insert: {
          id?: number;
          pdf_path?: string | null;
          uploaded_at?: string | null;
          uploaded_by?: string | null;
        };
        Update: {
          pdf_path?: string | null;
          uploaded_at?: string | null;
          uploaded_by?: string | null;
        };
      };
      support_settings: {
        Row: {
          project_key: string;
          empresa_nombre: string;
          estado_adhesion: "pendiente" | "aceptada" | "rechazada" | "suspendida";
          aceptada_en: string | null;
          aceptada_por: string | null;
          plan_activo: boolean;
          plan_nombre: string;
          plan_vence_en: string | null;
          stripe_customer_id: string | null;
          stripe_subscription_id: string | null;
          solver_provider: "manual" | "solo_triaje_ia" | "cursor_cloud" | "github_issue" | "webhook_externo";
          solver_webhook_url: string | null;
          cursor_model: "composer-2.5" | "auto";
          auto_merge_enabled: boolean;
          max_agent_runs_per_week: number;
          support_inbox_email: string | null;
          brevo_sender_email: string | null;
          brevo_sender_name: string;
          notify_admin_on_new: boolean;
          notify_user_on_updates: boolean;
          updated_by: string | null;
          updated_at: string;
        };
        Insert: {
          project_key: string;
          empresa_nombre?: string;
          estado_adhesion?: "pendiente" | "aceptada" | "rechazada" | "suspendida";
          aceptada_en?: string | null;
          aceptada_por?: string | null;
          plan_activo?: boolean;
          plan_nombre?: string;
          plan_vence_en?: string | null;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          solver_provider?: "manual" | "solo_triaje_ia" | "cursor_cloud" | "github_issue" | "webhook_externo";
          solver_webhook_url?: string | null;
          cursor_model?: "composer-2.5" | "auto";
          auto_merge_enabled?: boolean;
          max_agent_runs_per_week?: number;
          support_inbox_email?: string | null;
          brevo_sender_email?: string | null;
          brevo_sender_name?: string;
          notify_admin_on_new?: boolean;
          notify_user_on_updates?: boolean;
          updated_by?: string | null;
          updated_at?: string;
        };
        Update: {
          empresa_nombre?: string;
          estado_adhesion?: "pendiente" | "aceptada" | "rechazada" | "suspendida";
          aceptada_en?: string | null;
          aceptada_por?: string | null;
          plan_activo?: boolean;
          plan_nombre?: string;
          plan_vence_en?: string | null;
          stripe_customer_id?: string | null;
          stripe_subscription_id?: string | null;
          solver_provider?: "manual" | "solo_triaje_ia" | "cursor_cloud" | "github_issue" | "webhook_externo";
          solver_webhook_url?: string | null;
          cursor_model?: "composer-2.5" | "auto";
          auto_merge_enabled?: boolean;
          max_agent_runs_per_week?: number;
          support_inbox_email?: string | null;
          brevo_sender_email?: string | null;
          brevo_sender_name?: string;
          notify_admin_on_new?: boolean;
          notify_user_on_updates?: boolean;
          updated_by?: string | null;
          updated_at?: string;
        };
      };
      support_tickets: {
        Row: {
          id: string;
          codigo: string;
          project_key: string;
          user_id: string;
          user_email: string | null;
          user_role: string | null;
          titulo: string;
          descripcion: string;
          modulo: string | null;
          categoria: "duda" | "bug" | "datos" | "mejora";
          riesgo: "cero" | "bajo" | "alto";
          estado:
            | "nuevo"
            | "triaje"
            | "en_curso_manual"
            | "esperando_usuario"
            | "respondido_ia"
            | "agente_trabajando"
            | "pr_revision"
            | "pendiente_confirmacion"
            | "reabierto"
            | "resuelto"
            | "escalado_humano"
            | "cerrado";
          contexto: Json;
          solver_provider: string | null;
          cursor_model_override: "auto" | "composer-2.5" | null;
          debate_mode: boolean;
          external_issue_url: string | null;
          cursor_agent_id: string | null;
          cursor_run_id: string | null;
          github_branch: string | null;
          github_pr_number: number | null;
          github_pr_url: string | null;
          vercel_preview_url: string | null;
          auto_merge_permitido: boolean;
          solucion_resumen: string | null;
          solucion_propuesta_en: string | null;
          resuelto_en: string | null;
          resuelto_por: "usuario" | "superadmin" | "auto_inactividad" | null;
          reabierto_veces: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          codigo?: string;
          project_key?: string;
          user_id: string;
          user_email?: string | null;
          user_role?: string | null;
          titulo: string;
          descripcion: string;
          modulo?: string | null;
          categoria?: "duda" | "bug" | "datos" | "mejora";
          riesgo?: "cero" | "bajo" | "alto";
          estado?:
            | "nuevo"
            | "triaje"
            | "en_curso_manual"
            | "esperando_usuario"
            | "respondido_ia"
            | "agente_trabajando"
            | "pr_revision"
            | "pendiente_confirmacion"
            | "reabierto"
            | "resuelto"
            | "escalado_humano"
            | "cerrado";
          contexto?: Json;
          solver_provider?: string | null;
          cursor_model_override?: "auto" | "composer-2.5" | null;
          debate_mode?: boolean;
          external_issue_url?: string | null;
          cursor_agent_id?: string | null;
          cursor_run_id?: string | null;
          github_branch?: string | null;
          github_pr_number?: number | null;
          github_pr_url?: string | null;
          vercel_preview_url?: string | null;
          auto_merge_permitido?: boolean;
          solucion_resumen?: string | null;
          solucion_propuesta_en?: string | null;
          resuelto_en?: string | null;
          resuelto_por?: "usuario" | "superadmin" | "auto_inactividad" | null;
          reabierto_veces?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          codigo?: string;
          project_key?: string;
          user_email?: string | null;
          user_role?: string | null;
          titulo?: string;
          descripcion?: string;
          modulo?: string | null;
          categoria?: "duda" | "bug" | "datos" | "mejora";
          riesgo?: "cero" | "bajo" | "alto";
          estado?:
            | "nuevo"
            | "triaje"
            | "en_curso_manual"
            | "esperando_usuario"
            | "respondido_ia"
            | "agente_trabajando"
            | "pr_revision"
            | "pendiente_confirmacion"
            | "reabierto"
            | "resuelto"
            | "escalado_humano"
            | "cerrado";
          contexto?: Json;
          solver_provider?: string | null;
          cursor_model_override?: "auto" | "composer-2.5" | null;
          debate_mode?: boolean;
          external_issue_url?: string | null;
          cursor_agent_id?: string | null;
          cursor_run_id?: string | null;
          github_branch?: string | null;
          github_pr_number?: number | null;
          github_pr_url?: string | null;
          vercel_preview_url?: string | null;
          auto_merge_permitido?: boolean;
          solucion_resumen?: string | null;
          solucion_propuesta_en?: string | null;
          resuelto_en?: string | null;
          resuelto_por?: "usuario" | "superadmin" | "auto_inactividad" | null;
          reabierto_veces?: number;
          updated_at?: string;
        };
      };
      support_ticket_messages: {
        Row: {
          id: string;
          ticket_id: string;
          user_id: string | null;
          autor_tipo: "usuario" | "ia" | "agente_codigo" | "agente_cursor" | "superadmin" | "sistema";
          cuerpo: string;
          adjuntos: Json;
          interno: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          ticket_id: string;
          user_id?: string | null;
          autor_tipo: "usuario" | "ia" | "agente_codigo" | "agente_cursor" | "superadmin" | "sistema";
          cuerpo: string;
          adjuntos?: Json;
          interno?: boolean;
          created_at?: string;
        };
        Update: {
          cuerpo?: string;
          adjuntos?: Json;
          interno?: boolean;
        };
      };
      support_email_outbox: {
        Row: {
          id: string;
          project_key: string;
          ticket_id: string | null;
          destinatario_email: string;
          destinatario_tipo: "usuario" | "soporte" | "prueba";
          evento: string;
          asunto: string;
          cuerpo_html: string;
          cuerpo_texto: string;
          estado: "pendiente" | "enviado" | "entregado" | "rebote" | "bloqueado" | "error";
          intentos: number;
          brevo_message_id: string | null;
          ultimo_error: string | null;
          ultimo_evento_brevo: string | null;
          enviado_en: string | null;
          entregado_en: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          project_key?: string;
          ticket_id?: string | null;
          destinatario_email: string;
          destinatario_tipo?: "usuario" | "soporte" | "prueba";
          evento: string;
          asunto: string;
          cuerpo_html: string;
          cuerpo_texto: string;
          estado?: "pendiente" | "enviado" | "entregado" | "rebote" | "bloqueado" | "error";
          intentos?: number;
          brevo_message_id?: string | null;
          ultimo_error?: string | null;
          ultimo_evento_brevo?: string | null;
          enviado_en?: string | null;
          entregado_en?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          estado?: "pendiente" | "enviado" | "entregado" | "rebote" | "bloqueado" | "error";
          intentos?: number;
          brevo_message_id?: string | null;
          ultimo_error?: string | null;
          ultimo_evento_brevo?: string | null;
          enviado_en?: string | null;
          entregado_en?: string | null;
          updated_at?: string;
        };
      };
      support_user_prefs: {
        Row: {
          user_id: string;
          alert_email: string | null;
          notify_email: boolean;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          alert_email?: string | null;
          notify_email?: boolean;
          updated_at?: string;
        };
        Update: {
          alert_email?: string | null;
          notify_email?: boolean;
          updated_at?: string;
        };
      };
    };
  };
}
