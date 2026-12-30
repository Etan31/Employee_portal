import { useState, useSyncExternalStore } from 'react';
import { dismissRecord } from '../../hooks/useNavigation.js';

const sheetQuery = '(max-width: 700px)';

function subscribeToSheetLayout(onChange) {
  const media = window.matchMedia(sheetQuery);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

const usesSheetLayout = () => window.matchMedia(sheetQuery).matches;

export function useTaskBoxPreview(initialTask) {
  const useSheet = useSyncExternalStore(subscribeToSheetLayout, usesSheetLayout, () => false);
  const [tab, setTab] = useState('assigned');
  const [selectedTask, setSelectedTask] = useState(initialTask);
  const [dialog, setDialog] = useState(useSheet && initialTask ? 'detail' : null);
  const [linkedIdsByTask, setLinkedIdsByTask] = useState({});

  function selectTab(nextTab) {
    if (nextTab === tab) return;
    setTab(nextTab);
    setSelectedTask(null);
    setDialog(null);
  }

  function openTask(task) {
    setSelectedTask(task);
    setDialog(useSheet ? 'detail' : null);
  }

  function updateTaskLinks(taskId, linkedIds) {
    setLinkedIdsByTask(current => ({ ...current, [taskId]: linkedIds }));
  }

  function closeDialog() {
    if (dialog === 'detail') dismissRecord(selectedTask?.id);
    setDialog(null);
  }

  return {
    tab, selectTab, selectedTask, openTask, useSheet, dialog, linkedIdsByTask, updateTaskLinks,
    openCreation: () => setDialog('create'),
    openHistory: () => setDialog('history'),
    closeDialog,
  };
}
