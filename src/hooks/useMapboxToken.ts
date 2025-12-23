import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

export function useMapboxToken() {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchToken() {
      try {
        // First try environment variable (for local dev)
        const envToken = import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN;
        if (envToken) {
          setToken(envToken);
          setLoading(false);
          return;
        }

        // Fetch from edge function
        const { data, error } = await supabase.functions.invoke("get-mapbox-token");
        
        if (error) throw error;
        if (data?.token) {
          setToken(data.token);
        } else {
          setError("No token returned");
        }
      } catch (err) {
        console.error("Failed to fetch Mapbox token:", err);
        setError(err instanceof Error ? err.message : "Failed to fetch token");
      } finally {
        setLoading(false);
      }
    }

    fetchToken();
  }, []);

  return { token, loading, error };
}
