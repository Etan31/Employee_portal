/** Build a work-safe forest, breaking invalid reporting links without hiding people. */
export function staffTree(people) {
  const records = new Map(people.map(person => [person.id, person]));
  const nodes = new Map(people.map(person => [person.id, { key: person.id, label: person.name,
    data: { profile: { name: person.name, position: person.position, email: person.email, unit: person.unit } }, children: [] }]));
  const roots = [];
  const broken = new Set();
  for (const person of people) {
    const path = new Set();
    let current = person;
    while (current?.manager_id && records.has(current.manager_id)) {
      if (path.has(current.id)) { broken.add(current.id); break; }
      path.add(current.id);
      current = records.get(current.manager_id);
    }
  }
  for (const person of people) {
    const node = nodes.get(person.id);
    const parent = nodes.get(person.manager_id);
    if (person.manager_id && !parent) node.reportingIssue = 'Manager unavailable';
    if (broken.has(person.id)) node.reportingIssue = 'Reporting cycle';
    if (parent && !broken.has(person.id)) parent.children.push(node);
    else roots.push(node);
  }
  return roots;
}
