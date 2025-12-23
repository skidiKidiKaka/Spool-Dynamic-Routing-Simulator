-- Create route_cache table for caching Mapbox directions results
CREATE TABLE public.route_cache (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cache_key TEXT NOT NULL UNIQUE,
  coordinates JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create index for fast lookups
CREATE INDEX idx_route_cache_key ON public.route_cache(cache_key);

-- Enable RLS (allow public read for cached routes, service role for write)
ALTER TABLE public.route_cache ENABLE ROW LEVEL SECURITY;

-- Allow anyone to read cached routes
CREATE POLICY "Anyone can read route cache"
  ON public.route_cache
  FOR SELECT
  USING (true);

-- Allow service role to insert/update (handled by edge function)
CREATE POLICY "Service role can insert route cache"
  ON public.route_cache
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Service role can update route cache"
  ON public.route_cache
  FOR UPDATE
  USING (true);

-- Auto-cleanup old cache entries (older than 7 days)
CREATE OR REPLACE FUNCTION public.cleanup_old_route_cache()
RETURNS void AS $$
BEGIN
  DELETE FROM public.route_cache WHERE created_at < NOW() - INTERVAL '7 days';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;