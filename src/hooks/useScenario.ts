import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import type { Scenario, School, Student, ScenarioGenerateParams } from "@/types/simulator";

export function useScenario() {
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [schools, setSchools] = useState<School[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateScenario = useCallback(async (params: ScenarioGenerateParams): Promise<Scenario | null> => {
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke("generate-scenario", {
        body: params
      });

      if (error) throw error;

      const { scenario: newScenario, schools: newSchools, students: newStudents } = data;

      setScenario(newScenario);
      setSchools(newSchools);
      setStudents(newStudents);

      toast.success(`Generated scenario with ${newSchools.length} schools and ${newStudents.length} students`);
      
      return newScenario as Scenario;
    } catch (err) {
      console.error("Failed to generate scenario:", err);
      toast.error("Failed to generate scenario");
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const loadScenario = useCallback(async (scenarioId: string) => {
    try {
      const [scenarioRes, schoolsRes, studentsRes] = await Promise.all([
        supabase.from("scenarios").select("*").eq("id", scenarioId).single(),
        supabase.from("schools").select("*").eq("scenario_id", scenarioId),
        supabase.from("students").select("*").eq("scenario_id", scenarioId)
      ]);

      if (scenarioRes.error) throw scenarioRes.error;
      if (schoolsRes.error) throw schoolsRes.error;
      if (studentsRes.error) throw studentsRes.error;

      setScenario(scenarioRes.data);
      setSchools(schoolsRes.data);
      setStudents(studentsRes.data);
    } catch (err) {
      console.error("Failed to load scenario:", err);
      toast.error("Failed to load scenario");
    }
  }, []);

  return {
    scenario,
    schools,
    students,
    isGenerating,
    generateScenario,
    loadScenario
  };
}
