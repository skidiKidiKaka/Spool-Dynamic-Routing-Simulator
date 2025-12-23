-- Remove dangerous public DELETE policies (prevents anyone from wiping the database)
DROP POLICY IF EXISTS "Allow public delete scenarios" ON public.scenarios;
DROP POLICY IF EXISTS "Allow public delete schools" ON public.schools;
DROP POLICY IF EXISTS "Allow public delete students" ON public.students;
DROP POLICY IF EXISTS "Allow public delete stops" ON public.stops;
DROP POLICY IF EXISTS "Allow public delete stop_students" ON public.stop_students;
DROP POLICY IF EXISTS "Allow public delete plans" ON public.plans;
DROP POLICY IF EXISTS "Allow public delete buses" ON public.buses;
DROP POLICY IF EXISTS "Allow public delete route_nodes" ON public.route_nodes;
DROP POLICY IF EXISTS "Allow public delete route_lines" ON public.route_lines;

-- Note: Edge functions use service_role key, so they can still delete when generating new scenarios
-- Public users can only READ and INSERT, not DELETE