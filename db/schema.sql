CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  stripe_customer_id TEXT UNIQUE,
  phone TEXT,
  admin_notes TEXT,
  company_name TEXT,
  customer_type TEXT NOT NULL DEFAULT 'consumer',
  lifecycle_stage TEXT NOT NULL DEFAULT 'lead',
  preferred_contact TEXT NOT NULL DEFAULT 'email',
  address_line1 TEXT,
  address_line2 TEXT,
  city TEXT,
  state TEXT,
  postal_code TEXT,
  country TEXT NOT NULL DEFAULT 'US',
  tags TEXT[] NOT NULL DEFAULT '{}',
  acquisition_source TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS phone TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS admin_notes TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_name TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS customer_type TEXT NOT NULL DEFAULT 'consumer';
ALTER TABLE users ADD COLUMN IF NOT EXISTS lifecycle_stage TEXT NOT NULL DEFAULT 'lead';
ALTER TABLE users ADD COLUMN IF NOT EXISTS preferred_contact TEXT NOT NULL DEFAULT 'email';
ALTER TABLE users ADD COLUMN IF NOT EXISTS address_line1 TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS address_line2 TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS city TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS state TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS postal_code TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS country TEXT NOT NULL DEFAULT 'US';
ALTER TABLE users ADD COLUMN IF NOT EXISTS tags TEXT[] NOT NULL DEFAULT '{}';
ALTER TABLE users ADD COLUMN IF NOT EXISTS acquisition_source TEXT;

CREATE TABLE IF NOT EXISTS vehicles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  nickname TEXT,
  year INTEGER NOT NULL CHECK (year BETWEEN 1900 AND 2100),
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  color TEXT,
  vehicle_type TEXT NOT NULL DEFAULT 'daily' CHECK (vehicle_type IN ('daily', 'collector', 'business')),
  license_plate TEXT,
  plate_state TEXT,
  vin_last_six TEXT,
  service_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS license_plate TEXT;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS plate_state TEXT;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS vin_last_six TEXT;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS service_notes TEXT;
ALTER TABLE vehicles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE TABLE IF NOT EXISTS memberships (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT NOT NULL UNIQUE,
  stripe_customer_id TEXT NOT NULL,
  plan_code TEXT NOT NULL,
  vehicle_count INTEGER NOT NULL DEFAULT 1 CHECK (vehicle_count > 0),
  status TEXT NOT NULL DEFAULT 'incomplete',
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
  current_period_end TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE memberships ADD COLUMN IF NOT EXISTS cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TABLE IF NOT EXISTS membership_vehicles (
  membership_id TEXT NOT NULL REFERENCES memberships(id) ON DELETE CASCADE,
  vehicle_id TEXT NOT NULL REFERENCES vehicles(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (membership_id, vehicle_id)
);

CREATE TABLE IF NOT EXISTS service_requests (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vehicle_id TEXT REFERENCES vehicles(id) ON DELETE SET NULL,
  preferred_date DATE,
  preferred_window TEXT,
  service_type TEXT NOT NULL DEFAULT 'membership_detail',
  service_location TEXT NOT NULL DEFAULT 'home',
  service_address TEXT,
  notes TEXT,
  admin_notes TEXT,
  assigned_detailer TEXT,
  status TEXT NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'confirmed', 'in_progress', 'completed', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS preferred_window TEXT;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS service_location TEXT NOT NULL DEFAULT 'home';
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS service_address TEXT;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS admin_notes TEXT;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS assigned_detailer TEXT;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

-- Guest details stay on the request, never linked by an unverified email.
ALTER TABLE service_requests ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS guest_name TEXT;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS guest_email TEXT;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS guest_vehicle TEXT;
ALTER TABLE service_requests ADD COLUMN IF NOT EXISTS contact_phone TEXT;
CREATE INDEX IF NOT EXISTS service_requests_schedule_idx ON service_requests(preferred_date, preferred_window);

-- Serialize competing reservations, including admin/member edits. Allow pre-existing
-- overlaps to be edited or cancelled without invalidating the migration.
CREATE OR REPLACE FUNCTION reserve_arrival_window() RETURNS trigger LANGUAGE plpgsql AS $reserve$
BEGIN
  IF NEW.status NOT IN ('requested','confirmed','in_progress')
     OR NEW.preferred_date IS NULL OR NEW.preferred_window IS NULL THEN
    RETURN NEW;
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.status IN ('requested','confirmed','in_progress')
     AND OLD.preferred_date = NEW.preferred_date AND OLD.preferred_window = NEW.preferred_window THEN
    RETURN NEW;
  END IF;

  PERFORM pg_advisory_xact_lock(NEW.preferred_date - DATE '2000-01-01', hashtext(NEW.preferred_window));
  IF EXISTS (SELECT 1 FROM service_requests
             WHERE preferred_date = NEW.preferred_date AND preferred_window = NEW.preferred_window
               AND status IN ('requested','confirmed','in_progress') AND id <> NEW.id) THEN
    RAISE EXCEPTION 'Arrival window reserved'
      USING ERRCODE = '23505', CONSTRAINT = 'service_window_reserved';
  END IF;
  RETURN NEW;
END;
$reserve$;

DROP TRIGGER IF EXISTS check_arrival_window ON service_requests;
CREATE TRIGGER check_arrival_window BEFORE INSERT OR UPDATE ON service_requests
FOR EACH ROW EXECUTE FUNCTION reserve_arrival_window();

CREATE TABLE IF NOT EXISTS crm_activities (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  subject TEXT NOT NULL,
  details TEXT,
  due_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  created_by TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS stripe_webhook_events (
  event_id TEXT PRIMARY KEY,
  event_type TEXT NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS vehicles_user_id_idx ON vehicles(user_id);
CREATE INDEX IF NOT EXISTS memberships_user_id_idx ON memberships(user_id);
CREATE INDEX IF NOT EXISTS memberships_customer_id_idx ON memberships(stripe_customer_id);
CREATE INDEX IF NOT EXISTS membership_vehicles_user_id_idx ON membership_vehicles(user_id);
CREATE INDEX IF NOT EXISTS membership_vehicles_vehicle_id_idx ON membership_vehicles(vehicle_id);
CREATE INDEX IF NOT EXISTS service_requests_user_id_idx ON service_requests(user_id);
CREATE INDEX IF NOT EXISTS service_requests_status_idx ON service_requests(status);
CREATE INDEX IF NOT EXISTS crm_activities_user_id_idx ON crm_activities(user_id);
CREATE INDEX IF NOT EXISTS crm_activities_due_at_idx ON crm_activities(due_at) WHERE completed_at IS NULL;
