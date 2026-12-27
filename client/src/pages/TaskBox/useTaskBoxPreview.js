import { useState, useSyncExternalStore } from 'react';

const sheetQuery = '(max-width: 700px)';

function subscribeToSheetLayout(onChange) {
  const media = window.matchMedia(sheetQuery);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

const usesSheetLayout = () => window.matchMedia(sheetQuery).matches;

export function useTaskBoxPreview() {
  const useSheet = useSyncExternalStore(subscribeToSheetLayout, usesSheetLayout, () => false);
  const [tab, setTab] = useState('assigned');
  const [selectedTask, setSelectedTask] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [linkedIdsByTask, setLinkedIdsByTask] = useState({});

  function selectTab(nextTab) {
    if (nextTab === tab) return;
    setTab(nextTab);
    setSelectedTask(null);
  }

  function openTask(task) {
    setSelectedTask(task);
    if (useSheet) setDialog('detail');
  }

  function updateTaskLinks(taskId, linkedIds) {
    setLinkedIdsByTask(current => ({ ...current, [taskId]: linkedIds }));
  }

  return {
    tab, selectTab, selectedTask, openTask, useSheet, dialog, linkedIdsByTask, updateTaskLinks,
    openCreation: () => setDialog('create'),
    openHistory: () => setDialog('history'),
    closeDialog: () => setDialog(null),
  };
}
