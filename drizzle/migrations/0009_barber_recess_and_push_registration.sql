CREATE OR REPLACE FUNCTION public.register_push_device(_token text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_user uuid := (select auth.uid()); v_email text := lower(auth.jwt()->>'email');
BEGIN
 IF v_user IS NULL OR NOT public.is_barber_link_admin() THEN RAISE EXCEPTION 'Acesso não autorizado' USING ERRCODE='42501'; END IF;
 IF _token IS NULL OR length(_token) < 20 OR length(_token) > 4096 THEN RAISE EXCEPTION 'Dispositivo inválido' USING ERRCODE='22023'; END IF;
 INSERT INTO public.push_tokens(token,user_id,email) VALUES (_token,v_user,v_email)
 ON CONFLICT(token) DO UPDATE SET user_id=excluded.user_id,email=excluded.email,created_at=now();
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION public.register_push_device(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.register_push_device(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.can_manage_barber_recess(_barber_id uuid)
RETURNS boolean LANGUAGE sql STABLE SET search_path='' AS $$
 SELECT public.is_barber_link_admin() AND (
 lower(auth.jwt()->>'email')='natanvivian39@gmail.com' OR EXISTS (
 SELECT 1 FROM public.barbers b WHERE b.id=_barber_id AND (
 (lower(auth.jwt()->>'email')='juniorjosias2018@gmail.com' AND upper(b.name) IN ('JUNIOR','JÚNIOR')) OR
 (lower(auth.jwt()->>'email')='douglasmachadodigao@gmail.com' AND upper(b.name)='DOUGLAS'))));
$$;
REVOKE ALL ON FUNCTION public.can_manage_barber_recess(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_barber_recess(uuid) TO authenticated, service_role;

CREATE TABLE public.barber_recess_days (
 barber_id uuid NOT NULL REFERENCES public.barbers(id) ON DELETE CASCADE,
 recess_date date NOT NULL,
 PRIMARY KEY(barber_id,recess_date),
 CONSTRAINT recess_december_2026 CHECK (recess_date BETWEEN DATE '2026-12-20' AND DATE '2026-12-31')
);
GRANT SELECT ON public.barber_recess_days TO anon;
GRANT SELECT,INSERT,DELETE ON public.barber_recess_days TO authenticated;
GRANT ALL ON public.barber_recess_days TO service_role;
ALTER TABLE public.barber_recess_days ENABLE ROW LEVEL SECURITY;
CREATE POLICY recess_read ON public.barber_recess_days FOR SELECT TO anon,authenticated
 USING (EXISTS(SELECT 1 FROM public.barbers b WHERE b.id=barber_id AND b.active));
CREATE POLICY recess_insert ON public.barber_recess_days FOR INSERT TO authenticated WITH CHECK (public.can_manage_barber_recess(barber_id));
CREATE POLICY recess_delete ON public.barber_recess_days FOR DELETE TO authenticated USING (public.can_manage_barber_recess(barber_id));
ALTER PUBLICATION supabase_realtime ADD TABLE public.barber_recess_days;

CREATE OR REPLACE FUNCTION public.reject_recess_with_bookings()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(NEW.barber_id::text || NEW.recess_date::text));
 IF EXISTS(SELECT 1 FROM public.bookings b WHERE b.barber_id=NEW.barber_id AND b.booking_date=NEW.recess_date AND b.status <> 'cancelado') THEN
 RAISE EXCEPTION 'Este dia possui agendamentos. Reagende ou cancele antes de marcar recesso.' USING ERRCODE='23505';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER recess_reject_bookings BEFORE INSERT ON public.barber_recess_days FOR EACH ROW EXECUTE FUNCTION public.reject_recess_with_bookings();
CREATE OR REPLACE FUNCTION public.reject_booking_during_recess()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
BEGIN
 IF NEW.status='cancelado' OR NEW.barber_id IS NULL THEN RETURN NEW; END IF;
 IF TG_OP='UPDATE' THEN
 IF NEW.barber_id IS NOT DISTINCT FROM OLD.barber_id AND NEW.booking_date=OLD.booking_date AND NEW.booking_time=OLD.booking_time AND OLD.status <> 'cancelado' THEN RETURN NEW; END IF;
 END IF;
 PERFORM pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(NEW.barber_id::text || NEW.booking_date::text));
 IF EXISTS(SELECT 1 FROM public.barber_recess_days r WHERE r.barber_id=NEW.barber_id AND r.recess_date=NEW.booking_date) THEN
 RAISE EXCEPTION 'Barbeiro em recesso. Retorno em 3 de janeiro.' USING ERRCODE='23505';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER bookings_reject_recess BEFORE INSERT OR UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.reject_booking_during_recess();
REVOKE ALL ON FUNCTION public.reject_recess_with_bookings() FROM PUBLIC,anon,authenticated;
REVOKE ALL ON FUNCTION public.reject_booking_during_recess() FROM PUBLIC,anon,authenticated;