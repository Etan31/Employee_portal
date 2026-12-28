import { useLayoutEffect, useRef, useState } from 'react';

export function useReportingScope(branches) {
  const [{ departmentId, managerIds }, setScope] = useState({ departmentId: null, managerIds: [] });
  const branch = branches.find(({ department }) => department.id === departmentId) ?? branches[0];
  const managers = [];
  let members = branch?.roots;
  for (const id of managerIds) {
    const node = members?.find(({ person }) => person.id === id);
    if (!node) break;
    managers.push(node);
    members = node.reports;
  }
  const manager = managers.at(-1);
  const parent = managers.at(-2);
  const headingRef = useRef(null);
  const viewportRef = useRef(null);
  const moveFocus = useRef(false);

  useLayoutEffect(() => {
    if (viewportRef.current) viewportRef.current.scrollTop = 0;
    if (moveFocus.current) {
      headingRef.current?.focus();
      moveFocus.current = false;
    }
  }, [branch?.department.id, manager?.person.id]);

  function selectDepartment(id) {
    setScope({ departmentId: id, managerIds: [] });
  }

  function openReports(node) {
    moveFocus.current = true;
    setScope(current => ({ ...current, managerIds: [...current.managerIds.slice(0, managers.length), node.person.id] }));
  }

  function goBack() {
    moveFocus.current = true;
    setScope(current => ({ ...current, managerIds: current.managerIds.slice(0, managers.length - 1) }));
  }

  function goToDepartment() {
    moveFocus.current = true;
    setScope(current => ({ ...current, managerIds: [] }));
  }

  return { branch, manager, parent, headingRef, viewportRef, selectDepartment, openReports, goBack, goToDepartment };
}
