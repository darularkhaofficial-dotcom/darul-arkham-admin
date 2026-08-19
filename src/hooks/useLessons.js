import { useState, useEffect, useCallback } from "react";
import lessonService from "../services/lessonService";
import { useAuth } from "../context/AuthContext";

const useLessons = () => {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(true);
  const { admin: currentAdmin } = useAuth();

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await lessonService.getLessons();
    setLessons(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const createLesson = async (data) => {
    const result = await lessonService.createLesson(data, currentAdmin);
    if (result.success) await refresh();
    return result;
  };

  const updateLesson = async (id, data) => {
    const result = await lessonService.updateLesson(id, data, currentAdmin);
    if (result.success) await refresh();
    return result;
  };

  const togglePublish = async (lesson) => {
    const result = await lessonService.togglePublish(lesson, currentAdmin);
    if (result.success) await refresh();
    return result;
  };

  const moveToTrash = async (lesson) => {
    const result = await lessonService.moveToTrash(lesson, currentAdmin);
    if (result.success) await refresh();
    return result;
  };

  return {
    lessons,
    loading,
    refresh,
    createLesson,
    updateLesson,
    togglePublish,
    moveToTrash,
  };
};

export default useLessons;
