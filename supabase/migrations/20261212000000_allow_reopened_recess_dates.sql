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
           AND lower(b.name) IN ('junior', 'júnior')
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
               AND lower(b.name) IN ('junior', 'júnior')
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
