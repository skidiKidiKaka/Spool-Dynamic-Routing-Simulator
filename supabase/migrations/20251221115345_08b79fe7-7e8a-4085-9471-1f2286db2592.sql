-- Create enum types
CREATE TYPE tier_type AS ENUM ('premium', 'standard', 'saver');
CREATE TYPE plan_type AS ENUM ('baseline', 'spool');
CREATE TYPE run_type AS ENUM ('morning', 'afternoon');
CREATE TYPE node_type AS ENUM ('depot', 'stop', 'school');

-- Scenarios table
CREATE TABLE public.scenarios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  region TEXT NOT NULL DEFAULT 'phoenix',
  seed INTEGER NOT NULL,
  num_schools INTEGER NOT NULL,
  num_students INTEGER NOT NULL,
  depot_lat DOUBLE PRECISION NOT NULL,
  depot_lng DOUBLE PRECISION NOT NULL,
  bbox_json JSONB NOT NULL
);

-- Schools table
CREATE TABLE public.schools (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  scenario_id UUID NOT NULL REFERENCES public.scenarios(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  start_time TIME NOT NULL DEFAULT '08:00:00',
  end_time TIME NOT NULL DEFAULT '15:00:00'
);

-- Students table
CREATE TABLE public.students (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  scenario_id UUID NOT NULL REFERENCES public.scenarios(id) ON DELETE CASCADE,
  school_id UUID NOT NULL REFERENCES public.schools(id) ON DELETE CASCADE,
  home_lat DOUBLE PRECISION NOT NULL,
  home_lng DOUBLE PRECISION NOT NULL,
  tier tier_type NOT NULL DEFAULT 'standard',
  active_today BOOLEAN NOT NULL DEFAULT true
);

-- Stops table
CREATE TABLE public.stops (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  scenario_id UUID NOT NULL REFERENCES public.scenarios(id) ON DELETE CASCADE,
  tier tier_type NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  student_count INTEGER NOT NULL DEFAULT 0
);

-- Stop-students junction table
CREATE TABLE public.stop_students (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stop_id UUID NOT NULL REFERENCES public.stops(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES public.students(id) ON DELETE CASCADE,
  UNIQUE(stop_id, student_id)
);

-- Plans table
CREATE TABLE public.plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  scenario_id UUID NOT NULL REFERENCES public.scenarios(id) ON DELETE CASCADE,
  plan_type plan_type NOT NULL,
  run_type run_type NOT NULL,
  tier tier_type NOT NULL,
  bus_capacity INTEGER NOT NULL DEFAULT 45,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  metrics_json JSONB
);

-- Buses table
CREATE TABLE public.buses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  plan_id UUID NOT NULL REFERENCES public.plans(id) ON DELETE CASCADE,
  bus_index INTEGER NOT NULL,
  capacity INTEGER NOT NULL DEFAULT 45
);

-- Route nodes table
CREATE TABLE public.route_nodes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  bus_id UUID NOT NULL REFERENCES public.buses(id) ON DELETE CASCADE,
  node_type node_type NOT NULL,
  ref_id UUID,
  sequence_index INTEGER NOT NULL,
  eta_min DOUBLE PRECISION
);

-- Route lines table
CREATE TABLE public.route_lines (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  bus_id UUID NOT NULL REFERENCES public.buses(id) ON DELETE CASCADE,
  geojson_linestring_json JSONB NOT NULL
);

-- Create indexes for better performance
CREATE INDEX idx_schools_scenario ON public.schools(scenario_id);
CREATE INDEX idx_students_scenario ON public.students(scenario_id);
CREATE INDEX idx_students_school ON public.students(school_id);
CREATE INDEX idx_stops_scenario ON public.stops(scenario_id);
CREATE INDEX idx_stop_students_stop ON public.stop_students(stop_id);
CREATE INDEX idx_stop_students_student ON public.stop_students(student_id);
CREATE INDEX idx_plans_scenario ON public.plans(scenario_id);
CREATE INDEX idx_buses_plan ON public.buses(plan_id);
CREATE INDEX idx_route_nodes_bus ON public.route_nodes(bus_id);
CREATE INDEX idx_route_lines_bus ON public.route_lines(bus_id);

-- Enable RLS but allow public access for this prototype
ALTER TABLE public.scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schools ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stops ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stop_students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.buses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.route_nodes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.route_lines ENABLE ROW LEVEL SECURITY;

-- Create public read/write policies for prototype
CREATE POLICY "Allow public read scenarios" ON public.scenarios FOR SELECT USING (true);
CREATE POLICY "Allow public insert scenarios" ON public.scenarios FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete scenarios" ON public.scenarios FOR DELETE USING (true);

CREATE POLICY "Allow public read schools" ON public.schools FOR SELECT USING (true);
CREATE POLICY "Allow public insert schools" ON public.schools FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete schools" ON public.schools FOR DELETE USING (true);

CREATE POLICY "Allow public read students" ON public.students FOR SELECT USING (true);
CREATE POLICY "Allow public insert students" ON public.students FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete students" ON public.students FOR DELETE USING (true);

CREATE POLICY "Allow public read stops" ON public.stops FOR SELECT USING (true);
CREATE POLICY "Allow public insert stops" ON public.stops FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete stops" ON public.stops FOR DELETE USING (true);

CREATE POLICY "Allow public read stop_students" ON public.stop_students FOR SELECT USING (true);
CREATE POLICY "Allow public insert stop_students" ON public.stop_students FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete stop_students" ON public.stop_students FOR DELETE USING (true);

CREATE POLICY "Allow public read plans" ON public.plans FOR SELECT USING (true);
CREATE POLICY "Allow public insert plans" ON public.plans FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete plans" ON public.plans FOR DELETE USING (true);

CREATE POLICY "Allow public read buses" ON public.buses FOR SELECT USING (true);
CREATE POLICY "Allow public insert buses" ON public.buses FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete buses" ON public.buses FOR DELETE USING (true);

CREATE POLICY "Allow public read route_nodes" ON public.route_nodes FOR SELECT USING (true);
CREATE POLICY "Allow public insert route_nodes" ON public.route_nodes FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete route_nodes" ON public.route_nodes FOR DELETE USING (true);

CREATE POLICY "Allow public read route_lines" ON public.route_lines FOR SELECT USING (true);
CREATE POLICY "Allow public insert route_lines" ON public.route_lines FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public delete route_lines" ON public.route_lines FOR DELETE USING (true);