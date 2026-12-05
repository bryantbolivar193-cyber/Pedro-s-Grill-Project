CREATE TABLE public.solicitud_tracking_links (
    solicitud_id uuid NOT NULL,
    token_hash character(64) NOT NULL,
    created_at timestamp with time zone NOT NULL DEFAULT now(),
    expires_at timestamp with time zone NOT NULL,
    revoked_at timestamp with time zone,
    CONSTRAINT solicitud_tracking_links_pkey PRIMARY KEY (solicitud_id),
    CONSTRAINT solicitud_tracking_links_token_hash_key UNIQUE (token_hash),
    CONSTRAINT solicitud_tracking_links_solicitud_id_fkey
        FOREIGN KEY (solicitud_id)
        REFERENCES public.solicitudes_contrato (id)
        ON DELETE CASCADE,
    CONSTRAINT solicitud_tracking_links_token_hash_check
        CHECK (token_hash ~ '^[0-9a-f]{64}$')
);

CREATE INDEX solicitud_tracking_links_expires_at_idx
    ON public.solicitud_tracking_links USING btree (expires_at);
