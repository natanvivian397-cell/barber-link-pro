-- Allow individually reopened dates during the selectable December 2026 recess.
-- The admin calendar (barber_recess_days) is authoritative for 20–31 Dec 2026.
-- Outside this window, the recurring holiday protection remains unchanged.
--
-- The trigger name and function below match the definitions in
-- 20261031120000_production_security_hardening.sql.

CREATE OR REPLACE FUNCTION public.prevent_recurring_holiday_booking()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF NEW.status IS DISTINCT FROM 'cancelado'
     AND NOT (
       NEW.booking_date IN (DATE '2026-12-24', DATE '2026-12-26')
       AND EXISTS (
         SELECT 1
         FROM public.barbers b
         WHERE b.id = NEW.barber_id
           
       )
       AND NOT EXISTS (
         SELECT 1
         FROM public.barber_recess_days r
         WHERE r.barber_id = NEW.barber_id
           AND r.recess_date = NEW.booking_date
       )
     )
     AND NOT (
       NEW.booking_date BETWEEN DATE '2026-12-20' AND DATE '2026-12-31'
     )
     AND to_char(NEW.booking_date, 'MM-DD') IN (
       '12-24', '12-25', '12-26', '12-31', '01-01', '01-02'
     ) THEN
    RAISE EXCEPTION 'Barbearia fechada nesta data' USING ERRCODE = '23505';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS bookings_prevent_recurring_holiday ON public.bookings;
CREATE TRIGGER bookings_prevent_recurring_holiday
BEFORE INSERT OR UPDATE OF booking_date ON public.bookings
FOR EACH ROW EXECUTE FUNCTION public.prevent_recurring_holiday_booking();


-- The optional global blocked-date trigger is independent from the recurring
-- holiday trigger above. It must also honor the per-barber reopening for Junior.
DO $$
BEGIN
  IF to_regclass('public.booking_blocked_dates') IS NOT NULL THEN
    EXECUTE $ddl$
      CREATE OR REPLACE FUNCTION public.prevent_booking_on_blocked_date()
      RETURNS trigger
      LANGUAGE plpgsql
      SET search_path = ''
      AS $fn$
      BEGIN
        IF NEW.booking_date IN (DATE '2026-12-24', DATE '2026-12-26')
           AND EXISTS (
             SELECT 1 FROM public.barbers b
             WHERE b.id = NEW.barber_id
               
           )
           AND NOT EXISTS (
             SELECT 1 FROM public.barber_recess_days r
             WHERE r.barber_id = NEW.barber_id
               AND r.recess_date = NEW.booking_date
           ) THEN
          RETURN NEW;
        END IF;

        IF EXISTS (
          SELECT 1 FROM public.booking_blocked_dates d
          WHERE d.blocked_date = NEW.booking_date
        ) THEN
          RAISE EXCEPTION 'Barbearia fechada nesta data' USING ERRCODE = '23505';
        END IF;
        RETURN NEW;
      END;
      $fn$;
    $ddl$;

    DROP TRIGGER IF EXISTS bookings_reject_blocked_dates ON public.bookings;
    CREATE TRIGGER bookings_reject_blocked_dates
      BEFORE INSERT OR UPDATE OF booking_date ON public.bookings
      FOR EACH ROW EXECUTE FUNCTION public.prevent_booking_on_blocked_date();
  END IF;
END;
$$;


-- Recreate the authenticated booking RPC with the same date exception for both barbers.
CREATE OR REPLACE FUNCTION public.create_booking_authenticated(
  _barber_id uuid,
  _customer_name text,
  _customer_phone text,
  _service_id uuid,
  _booking_date date,
  _booking_time text,
  _notes text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_booking_id uuid;
  v_service public.services%ROWTYPE;
  v_day public.schedule_settings%ROWTYPE;
  v_requested_minutes integer;
  v_service_minutes integer;
  v_date_override boolean := false;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Faça login para confirmar o agendamento';
  END IF;

  IF length(trim(coalesce(_customer_name, ''))) < 2
     OR length(regexp_replace(coalesce(_customer_phone, ''), '[^0-9]', '', 'g')) < 10 THEN
    RAISE EXCEPTION 'Informe nome e WhatsApp válidos';
  END IF;

  IF _booking_date IS NULL
     OR _booking_date < (now() AT TIME ZONE 'America/Sao_Paulo')::date THEN
    RAISE EXCEPTION 'Escolha uma data válida';
  END IF;

  IF _booking_time IS NULL OR _booking_time !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' THEN
    RAISE EXCEPTION 'Horário inválido';
  END IF;

  IF _booking_date = (now() AT TIME ZONE 'America/Sao_Paulo')::date
     AND _booking_time::time <= (now() AT TIME ZONE 'America/Sao_Paulo')::time THEN
    RAISE EXCEPTION 'Horário já passou';
  END IF;

  SELECT * INTO v_service
  FROM public.services
  WHERE id = _service_id AND active;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Escolha um serviço ativo';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM public.barbers WHERE id = _barber_id AND active
  ) THEN
    RAISE EXCEPTION 'Escolha um barbeiro ativo';
  END IF;

  v_date_override := _booking_date IN (DATE '2026-12-24', DATE '2026-12-26');

  SELECT * INTO v_day
  FROM public.schedule_settings
  WHERE barber_id = _barber_id
    AND weekday = extract(dow FROM _booking_date)::integer
    AND (
      is_open
      OR (
        v_date_override
        AND NOT EXISTS (
          SELECT 1 FROM public.barber_recess_days r
          WHERE r.barber_id = _barber_id AND r.recess_date = _booking_date
        )
      )
    );
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Dia fechado';
  END IF;

  v_requested_minutes := split_part(_booking_time, ':', 1)::integer * 60
                       + split_part(_booking_time, ':', 2)::integer;
  v_service_minutes := coalesce(v_service.duration_min, 30);

  IF NOT (
    (
      v_requested_minutes >= split_part(v_day.morning_start, ':', 1)::integer * 60
                          + split_part(v_day.morning_start, ':', 2)::integer
      AND v_requested_minutes + v_service_minutes <=
          split_part(v_day.morning_end, ':', 1)::integer * 60
        + split_part(v_day.morning_end, ':', 2)::integer
    )
    OR
    (
      v_requested_minutes >= split_part(v_day.afternoon_start, ':', 1)::integer * 60
                          + split_part(v_day.afternoon_start, ':', 2)::integer
      AND v_requested_minutes + v_service_minutes <=
          split_part(v_day.afternoon_end, ':', 1)::integer * 60
        + split_part(v_day.afternoon_end, ':', 2)::integer
    )
  ) THEN
    RAISE EXCEPTION 'Serviço fora do expediente';
  END IF;

  INSERT INTO public.bookings (
    user_id, barber_id, customer_name, customer_phone, service_id,
    service_name, price, duration_min, booking_date, booking_time, notes
  )
  VALUES (
    v_user_id, _barber_id, trim(_customer_name),
    trim(_customer_phone), v_service.id, v_service.name,
    v_service.price, v_service_minutes, _booking_date, _booking_time,
    nullif(trim(coalesce(_notes, '')), '')
  )
  RETURNING id INTO v_booking_id;

  RETURN v_booking_id;
END;
$$;


REVOKE ALL ON FUNCTION public.create_booking_authenticated(uuid, text, text, uuid, date, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_booking_authenticated(uuid, text, text, uuid, date, text, text) TO authenticated;
