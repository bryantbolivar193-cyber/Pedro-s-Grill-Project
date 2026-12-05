SET LOCAL search_path TO public;

CREATE SEQUENCE public.administradores_id_seq
    AS integer
    INCREMENT BY 1
    MINVALUE 1
    MAXVALUE 2147483647
    START WITH 1
    CACHE 1
    NO CYCLE;

CREATE TABLE public.administradores (
    id integer DEFAULT nextval('administradores_id_seq'::regclass)
        CONSTRAINT administradores_id_not_null NOT NULL,
    nombre character varying(100)
        CONSTRAINT administradores_nombre_not_null NOT NULL,
    usuario character varying(50)
        CONSTRAINT administradores_usuario_not_null NOT NULL,
    correo character varying(150)
        CONSTRAINT administradores_correo_not_null NOT NULL,
    password_hash text
        CONSTRAINT administradores_password_hash_not_null NOT NULL,
    activo boolean DEFAULT true
        CONSTRAINT administradores_activo_not_null NOT NULL,
    fecha_creacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP
        CONSTRAINT administradores_fecha_creacion_not_null NOT NULL,
    fecha_actualizacion timestamp without time zone DEFAULT CURRENT_TIMESTAMP
        CONSTRAINT administradores_fecha_actualizacion_not_null NOT NULL,
    CONSTRAINT administradores_pkey PRIMARY KEY (id),
    CONSTRAINT administradores_correo_key UNIQUE (correo),
    CONSTRAINT administradores_usuario_key UNIQUE (usuario),
    CONSTRAINT chk_administradores_correo_no_vacio
        CHECK (correo IS NOT NULL AND correo::text !~ '^[[:space:]]*$'::text),
    CONSTRAINT chk_administradores_nombre_no_vacio
        CHECK (nombre IS NOT NULL AND nombre::text !~ '^[[:space:]]*$'::text),
    CONSTRAINT chk_administradores_usuario_no_vacio
        CHECK (usuario IS NOT NULL AND usuario::text !~ '^[[:space:]]*$'::text)
);

ALTER SEQUENCE public.administradores_id_seq
    OWNED BY public.administradores.id;

CREATE TABLE public.solicitudes_contrato (
    id uuid
        CONSTRAINT solicitudes_contrato_id_not_null NOT NULL,
    nombre_empresa character varying(150)
        CONSTRAINT solicitudes_contrato_nombre_empresa_not_null NOT NULL,
    nombre_contacto character varying(150)
        CONSTRAINT solicitudes_contrato_nombre_contacto_not_null NOT NULL,
    correo_empresa character varying(180)
        CONSTRAINT solicitudes_contrato_correo_empresa_not_null NOT NULL,
    telefono_contacto character varying(30)
        CONSTRAINT solicitudes_contrato_telefono_contacto_not_null NOT NULL,
    cantidad_empleados integer
        CONSTRAINT solicitudes_contrato_cantidad_empleados_not_null NOT NULL,
    tipo_alimentacion text[]
        CONSTRAINT solicitudes_contrato_tipo_alimentacion_not_null NOT NULL,
    frecuencia_servicio character varying(30)
        CONSTRAINT solicitudes_contrato_frecuencia_servicio_not_null NOT NULL,
    observaciones text,
    estado character varying(30) DEFAULT 'pendiente'::character varying
        CONSTRAINT solicitudes_contrato_estado_not_null NOT NULL,
    fecha_solicitud timestamp with time zone DEFAULT now()
        CONSTRAINT solicitudes_contrato_fecha_solicitud_not_null NOT NULL,
    CONSTRAINT solicitudes_contrato_pkey PRIMARY KEY (id),
    CONSTRAINT solicitudes_contrato_cantidad_empleados_check
        CHECK (cantidad_empleados > 0),
    CONSTRAINT chk_estado
        CHECK (estado::text = ANY (ARRAY['pendiente'::character varying, 'en_revision'::character varying, 'respondida'::character varying, 'aprobada'::character varying, 'rechazada'::character varying]::text[])),
    CONSTRAINT chk_frecuencia
        CHECK (frecuencia_servicio::text = ANY (ARRAY['diario'::character varying, 'semanal'::character varying, 'mensual'::character varying, 'ocasional'::character varying]::text[])),
    CONSTRAINT chk_solicitudes_contrato_tipo_alimentacion_no_vacio
        CHECK (cardinality(tipo_alimentacion) > 0 AND array_ndims(tipo_alimentacion) = 1),
    CONSTRAINT chk_solicitudes_contrato_tipo_alimentacion_sin_duplicados
        CHECK (
            cardinality(array_positions(tipo_alimentacion, 'desayuno'::text)) <= 1
            AND cardinality(array_positions(tipo_alimentacion, 'almuerzo'::text)) <= 1
            AND cardinality(array_positions(tipo_alimentacion, 'cena'::text)) <= 1
            AND cardinality(array_positions(tipo_alimentacion, 'refrigerios'::text)) <= 1
            AND cardinality(array_positions(tipo_alimentacion, 'combinado'::text)) <= 1
        ),
    CONSTRAINT chk_solicitudes_contrato_tipo_alimentacion_valores
        CHECK (
            array_position(tipo_alimentacion, NULL::text) IS NULL
            AND tipo_alimentacion <@ ARRAY['desayuno'::text, 'almuerzo'::text, 'cena'::text, 'refrigerios'::text, 'combinado'::text]
        ),
    CONSTRAINT chk_solicitudes_correo_empresa_longitud
        CHECK (
            correo_empresa IS NOT NULL
            AND char_length(regexp_replace(correo_empresa::text, '^[[:space:]]+|[[:space:]]+$'::text, ''::text, 'g'::text)) >= 1
            AND char_length(regexp_replace(correo_empresa::text, '^[[:space:]]+|[[:space:]]+$'::text, ''::text, 'g'::text)) <= 180
        ),
    CONSTRAINT chk_solicitudes_nombre_contacto_longitud
        CHECK (
            nombre_contacto IS NOT NULL
            AND char_length(regexp_replace(nombre_contacto::text, '^[[:space:]]+|[[:space:]]+$'::text, ''::text, 'g'::text)) >= 2
            AND char_length(regexp_replace(nombre_contacto::text, '^[[:space:]]+|[[:space:]]+$'::text, ''::text, 'g'::text)) <= 100
        ),
    CONSTRAINT chk_solicitudes_nombre_empresa_longitud
        CHECK (
            nombre_empresa IS NOT NULL
            AND char_length(regexp_replace(nombre_empresa::text, '^[[:space:]]+|[[:space:]]+$'::text, ''::text, 'g'::text)) >= 2
            AND char_length(regexp_replace(nombre_empresa::text, '^[[:space:]]+|[[:space:]]+$'::text, ''::text, 'g'::text)) <= 120
        ),
    CONSTRAINT chk_solicitudes_observaciones_longitud
        CHECK (observaciones IS NULL OR char_length(observaciones) <= 1000),
    CONSTRAINT chk_solicitudes_telefono_contacto_formato
        CHECK (
            telefono_contacto IS NOT NULL
            AND char_length(telefono_contacto::text) <= 30
            AND telefono_contacto::text !~ '^[[:space:]]*$'::text
            AND telefono_contacto::text !~ '^[[:space:]]'::text
            AND telefono_contacto::text !~ '[[:space:]]$'::text
            AND telefono_contacto::text ~ '^[+]?[0-9[:space:]\().-]+$'::text
            AND char_length(regexp_replace(telefono_contacto::text, '[^0-9]'::text, ''::text, 'g'::text)) >= 7
            AND char_length(regexp_replace(telefono_contacto::text, '[^0-9]'::text, ''::text, 'g'::text)) <= 15
        )
);
