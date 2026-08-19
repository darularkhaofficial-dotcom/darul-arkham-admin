import { useState, useEffect, useCallback } from "react";
import subjectService from "../services/subjectService";
import { useAuth } from "../context/AuthContext";
import { useGlobalSettings } from "../context/SettingsContext";

const useSubjects = () => {
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const auth = useAuth() || {};
  const currentAdmin = auth.admin || {};

  const globalSettings = useGlobalSettings() || {};
  const subjectSettings = globalSettings.subjects || globalSettings.settings?.subjects || {};

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await subjectService.getSubjects();
      setSubjects(data);
    } catch (error) {
      console.error("Refresh Subjects Error:", error);
      setSubjects([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const executeAction = async (action) => {
    const result = await action();
    if (result.success) {
      await refresh();
    }
    return result;
  };

  const createSubject = async (data) =>
    executeAction(() =>
      subjectService.createSubject(data, currentAdmin, subjectSettings)
    );

  const updateSubject = async (id, data) =>
    executeAction(() =>
      subjectService.updateSubject(id, data, currentAdmin, subjectSettings)
    );

  const toggleStatus = async (subject) =>
    executeAction(() => subjectService.toggleStatus(subject, currentAdmin));

  const deleteSubject = async (subject) =>
    executeAction(() => subjectService.deleteSubject(subject, currentAdmin));

  return {
    subjects,
    loading,
    refresh,
    createSubject,
    updateSubject,
    toggleStatus,
    deleteSubject,
    subjectSettings,
  };
};

export default useSubjects;
