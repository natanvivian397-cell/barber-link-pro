DO $mig$
DECLARE f text; v text; def text; newdef text;
BEGIN
  FOREACH f IN ARRAY ARRAY['create_booking_authenticated','create_booking_for_device'] LOOP
    v := CASE f WHEN 'create_booking_authenticated' THEN 'v_day' ELSE 'day_settings' END;
    SELECT pg_get_functiondef(p.oid) INTO def FROM pg_proc p WHERE p.proname = f AND p.pronamespace = 'public'::regnamespace;
    newdef := regexp_replace(def,
      'AND\s+is_open;\s*IF NOT FOUND THEN\s*RAISE EXCEPTION ''Dia fechado'';\s*END IF;',
      'AND (is_open OR _booking_date = DATE ''2026-12-21'');
  IF NOT FOUND THEN
    RAISE EXCEPTION ''Dia fechado'';
  END IF;
  IF _booking_date = DATE ''2026-12-21'' THEN
    ' || v || '.morning_start := ''08:00''; ' || v || '.morning_end := ''11:30'';
    ' || v || '.afternoon_start := ''14:00''; ' || v || '.afternoon_end := ''19:00'';
  END IF;');
    IF newdef = def THEN RAISE EXCEPTION 'pattern not found in %', f; END IF;
    EXECUTE newdef;
  END LOOP;
END $mig$;