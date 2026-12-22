CREATE TRIGGER "Appointment_barber_no_overlap_insert"
BEFORE INSERT ON "Appointment"
WHEN NEW."status" <> 'CANCELED'
  AND EXISTS (
    SELECT 1 FROM "Appointment"
    WHERE "barberId" = NEW."barberId"
      AND "status" <> 'CANCELED'
      AND "inicio" < NEW."fim"
      AND "fim" > NEW."inicio"
  )
BEGIN
  SELECT RAISE(ABORT, 'Appointment_barber_no_overlap');
END;

CREATE TRIGGER "Appointment_barber_no_overlap_update"
BEFORE UPDATE OF "barberId", "inicio", "fim", "status" ON "Appointment"
WHEN NEW."status" <> 'CANCELED'
  AND EXISTS (
    SELECT 1 FROM "Appointment"
    WHERE "id" <> NEW."id"
      AND "barberId" = NEW."barberId"
      AND "status" <> 'CANCELED'
      AND "inicio" < NEW."fim"
      AND "fim" > NEW."inicio"
  )
BEGIN
  SELECT RAISE(ABORT, 'Appointment_barber_no_overlap');
END;
