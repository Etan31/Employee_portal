export const assignedTasks = [];
export const taskLists = { assigned: assignedTasks, raised: [] };
export const taskReferences = [];

export const taskStatusTransitions = {
  'Not started': ['In progress'],
  'In progress': ['Blocked', 'Complete'],
  Blocked: [],
  Complete: [],
};
