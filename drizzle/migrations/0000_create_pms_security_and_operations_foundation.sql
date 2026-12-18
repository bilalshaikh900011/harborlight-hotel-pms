CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA public;
CREATE TYPE public.app_role AS ENUM ('admin', 'front_office', 'cashier', 'housekeeping', 'manager', 'viewer');
CREATE TYPE public.reservation_status AS ENUM ('tentative', 'confirmed', 'checked_in', 'checked_out', 'cancelled', 'no_show');
CREATE TYPE public.room_operational_status AS ENUM ('vacant_clean', 'vacant_dirty', 'occupied_clean', 'occupied_dirty', 'out_of_order', 'out_of_service');
CREATE TYPE public.folio_status AS ENUM ('open', 'closed', 'transferred', 'voided');
CREATE TYPE public.task_status AS ENUM ('pending', 'in_progress', 'completed', 'cancelled');

CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT 'Staff member' CHECK (char_length(display_name) BETWEEN 1 AND 100),
  locale text NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'ur')),
  preferences jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can read own profile" ON public.profiles FOR SELECT TO authenticated USING (id = (select auth.uid()));
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (id = (select auth.uid())) WITH CHECK (id = (select auth.uid()));

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
CREATE INDEX user_roles_user_id_idx ON public.user_roles (user_id);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE POLICY "Users can read own roles and admins can read roles" ON public.user_roles FOR SELECT TO authenticated
USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()), 'admin')));

CREATE OR REPLACE FUNCTION public.handle_new_user_profile()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name)
  VALUES (NEW.id, 'Staff member')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
CREATE TRIGGER on_auth_user_created_profile AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_profile();

CREATE TABLE public.room_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE CHECK (code IN ('STT', 'DLX', 'DTQ', 'STW')),
  name text NOT NULL,
  bed_configuration text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.room_types TO authenticated;
GRANT ALL ON public.room_types TO service_role;
ALTER TABLE public.room_types ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated staff can read room types" ON public.room_types FOR SELECT TO authenticated USING (true);
INSERT INTO public.room_types (code, name, bed_configuration) VALUES
  ('STT', 'Triple', 'Three separate single beds'),
  ('DLX', 'Deluxe King', 'One king bed'),
  ('DTQ', 'Twin Queen', 'Two queen beds'),
  ('STW', 'Twin', 'Two separate single beds');

CREATE TABLE public.rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_number text NOT NULL UNIQUE CHECK (room_number ~ '^[0-9]{3,4}$'),
  floor integer NOT NULL CHECK (floor >= 0),
  room_type_id uuid NOT NULL REFERENCES public.room_types(id),
  operational_status public.room_operational_status NOT NULL DEFAULT 'vacant_clean',
  is_active boolean NOT NULL DEFAULT true,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX rooms_room_type_id_idx ON public.rooms (room_type_id);
CREATE INDEX rooms_floor_status_idx ON public.rooms (floor, operational_status);
GRANT SELECT ON public.rooms TO authenticated;
GRANT ALL ON public.rooms TO service_role;
ALTER TABLE public.rooms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated staff can read rooms" ON public.rooms FOR SELECT TO authenticated USING (true);

CREATE TABLE public.suite_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  anchor_room_id uuid NOT NULL REFERENCES public.rooms(id),
  status text NOT NULL DEFAULT 'pending_confirmation' CHECK (status IN ('pending_confirmation', 'active', 'inactive')),
  notes text,
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX suite_configurations_anchor_room_id_idx ON public.suite_configurations (anchor_room_id);
CREATE INDEX suite_configurations_created_by_idx ON public.suite_configurations (created_by);
GRANT SELECT ON public.suite_configurations TO authenticated;
GRANT ALL ON public.suite_configurations TO service_role;
ALTER TABLE public.suite_configurations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated staff can read suite configurations" ON public.suite_configurations FOR SELECT TO authenticated USING (true);

CREATE TABLE public.suite_configuration_rooms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  suite_configuration_id uuid NOT NULL REFERENCES public.suite_configurations(id) ON DELETE CASCADE,
  room_id uuid NOT NULL REFERENCES public.rooms(id),
  UNIQUE (suite_configuration_id, room_id),
  UNIQUE (room_id)
);
CREATE INDEX suite_configuration_rooms_configuration_idx ON public.suite_configuration_rooms (suite_configuration_id);
GRANT SELECT ON public.suite_configuration_rooms TO authenticated;
GRANT ALL ON public.suite_configuration_rooms TO service_role;
ALTER TABLE public.suite_configuration_rooms ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated staff can read suite configuration rooms" ON public.suite_configuration_rooms FOR SELECT TO authenticated USING (true);

CREATE TABLE public.guests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 160),
  is_demo boolean NOT NULL DEFAULT false,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.guests TO authenticated;
GRANT ALL ON public.guests TO service_role;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated staff can read guests" ON public.guests FOR SELECT TO authenticated USING (true);

CREATE TABLE public.reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  confirmation_code text NOT NULL UNIQUE,
  primary_guest_id uuid NOT NULL REFERENCES public.guests(id),
  status public.reservation_status NOT NULL DEFAULT 'tentative',
  arrival_date date NOT NULL,
  departure_date date NOT NULL,
  adults smallint NOT NULL DEFAULT 1 CHECK (adults > 0),
  children smallint NOT NULL DEFAULT 0 CHECK (children >= 0),
  currency_code text NOT NULL DEFAULT 'USD' CHECK (currency_code ~ '^[A-Z]{3}$'),
  quoted_room_revenue_minor integer NOT NULL DEFAULT 0 CHECK (quoted_room_revenue_minor >= 0),
  is_demo boolean NOT NULL DEFAULT false,
  notes text,
  created_by uuid REFERENCES public.profiles(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (departure_date > arrival_date)
);
CREATE INDEX reservations_primary_guest_id_idx ON public.reservations (primary_guest_id);
CREATE INDEX reservations_arrival_departure_idx ON public.reservations (arrival_date, departure_date);
CREATE INDEX reservations_created_by_idx ON public.reservations (created_by);
GRANT SELECT ON public.reservations TO authenticated;
GRANT ALL ON public.reservations TO service_role;
ALTER TABLE public.reservations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated staff can read reservations" ON public.reservations FOR SELECT TO authenticated USING (true);

CREATE TABLE public.reservation_room_allocations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id uuid NOT NULL REFERENCES public.reservations(id) ON DELETE CASCADE,
  room_id uuid NOT NULL REFERENCES public.rooms(id),
  stay daterange NOT NULL,
  checked_in_at timestamptz,
  checked_out_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (reservation_id, room_id),
  EXCLUDE USING gist (room_id WITH =, stay WITH &&) WHERE (is_active)
);
CREATE INDEX reservation_room_allocations_reservation_id_idx ON public.reservation_room_allocations (reservation_id);
CREATE INDEX reservation_room_allocations_room_id_idx ON public.reservation_room_allocations (room_id);
GRANT SELECT ON public.reservation_room_allocations TO authenticated;
GRANT ALL ON public.reservation_room_allocations TO service_role;
ALTER TABLE public.reservation_room_allocations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated staff can read room allocations" ON public.reservation_room_allocations FOR SELECT TO authenticated USING (true);

CREATE TABLE public.room_moves (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  allocation_id uuid NOT NULL REFERENCES public.reservation_room_allocations(id),
  from_room_id uuid NOT NULL REFERENCES public.rooms(id),
  to_room_id uuid NOT NULL REFERENCES public.rooms(id),
  moved_at timestamptz NOT NULL DEFAULT now(),
  reason text NOT NULL,
  moved_by uuid REFERENCES public.profiles(id),
  CHECK (from_room_id <> to_room_id)
);
CREATE INDEX room_moves_allocation_id_idx ON public.room_moves (allocation_id);
CREATE INDEX room_moves_from_room_id_idx ON public.room_moves (from_room_id);
CREATE INDEX room_moves_to_room_id_idx ON public.room_moves (to_room_id);
CREATE INDEX room_moves_moved_by_idx ON public.room_moves (moved_by);
GRANT SELECT ON public.room_moves TO authenticated;
GRANT ALL ON public.room_moves TO service_role;
ALTER TABLE public.room_moves ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated staff can read room moves" ON public.room_moves FOR SELECT TO authenticated USING (true);

CREATE TABLE public.folios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reservation_id uuid NOT NULL REFERENCES public.reservations(id),
  folio_number text NOT NULL UNIQUE,
  status public.folio_status NOT NULL DEFAULT 'open',
  currency_code text NOT NULL DEFAULT 'USD' CHECK (currency_code ~ '^[A-Z]{3}$'),
  opened_at timestamptz NOT NULL DEFAULT now(),
  closed_at timestamptz
);
CREATE INDEX folios_reservation_id_idx ON public.folios (reservation_id);
GRANT SELECT ON public.folios TO authenticated;
GRANT ALL ON public.folios TO service_role;
ALTER TABLE public.folios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated staff can read folios" ON public.folios FOR SELECT TO authenticated USING (true);

CREATE TABLE public.folio_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  folio_id uuid NOT NULL REFERENCES public.folios(id) ON DELETE CASCADE,
  entry_type text NOT NULL CHECK (entry_type IN ('charge', 'payment', 'adjustment', 'transfer')),
  category text NOT NULL,
  description text NOT NULL,
  amount_minor integer NOT NULL,
  business_date date NOT NULL,
  posted_at timestamptz NOT NULL DEFAULT now(),
  posted_by uuid REFERENCES public.profiles(id),
  reversed_entry_id uuid REFERENCES public.folio_entries(id),
  is_demo boolean NOT NULL DEFAULT false
);
CREATE INDEX folio_entries_folio_id_idx ON public.folio_entries (folio_id);
CREATE INDEX folio_entries_business_date_idx ON public.folio_entries (business_date);
CREATE INDEX folio_entries_posted_by_idx ON public.folio_entries (posted_by);
CREATE INDEX folio_entries_reversed_entry_id_idx ON public.folio_entries (reversed_entry_id);
GRANT SELECT ON public.folio_entries TO authenticated;
GRANT ALL ON public.folio_entries TO service_role;
ALTER TABLE public.folio_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated staff can read folio entries" ON public.folio_entries FOR SELECT TO authenticated USING (true);

CREATE TABLE public.housekeeping_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.rooms(id),
  title text NOT NULL,
  status public.task_status NOT NULL DEFAULT 'pending',
  priority text NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  due_at timestamptz,
  assigned_to uuid REFERENCES public.profiles(id),
  completed_at timestamptz,
  is_demo boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX housekeeping_tasks_room_id_idx ON public.housekeeping_tasks (room_id);
CREATE INDEX housekeeping_tasks_status_due_idx ON public.housekeeping_tasks (status, due_at);
CREATE INDEX housekeeping_tasks_assigned_to_idx ON public.housekeeping_tasks (assigned_to);
GRANT SELECT ON public.housekeeping_tasks TO authenticated;
GRANT ALL ON public.housekeeping_tasks TO service_role;
ALTER TABLE public.housekeeping_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated staff can read housekeeping tasks" ON public.housekeeping_tasks FOR SELECT TO authenticated USING (true);

CREATE TABLE public.audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid REFERENCES public.profiles(id),
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id text NOT NULL,
  before_data jsonb,
  after_data jsonb,
  occurred_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX audit_events_actor_id_idx ON public.audit_events (actor_id);
CREATE INDEX audit_events_entity_idx ON public.audit_events (entity_type, entity_id);
GRANT SELECT ON public.audit_events TO authenticated;
GRANT ALL ON public.audit_events TO service_role;
ALTER TABLE public.audit_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Only admins can read audit events" ON public.audit_events FOR SELECT TO authenticated
USING ((select public.has_role((select auth.uid()), 'admin')));