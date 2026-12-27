export default function TimeManagementTabs({ id, label, tabs, selected, onSelect, className }) {
  function handleKey(event, index) {
    const last = tabs.length - 1;
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onSelect(tabs[next].id);
    event.currentTarget.parentElement.children[next].focus();
  }

  return <div className={className} role="tablist" aria-label={label}>
    {tabs.map(({ id: tab, label: name, icon: Icon }, index) => <button key={tab} type="button" role="tab"
      id={`${id}-tab-${tab}`} aria-controls={`${id}-panel-${tab}`}
      aria-selected={selected === tab} tabIndex={selected === tab ? 0 : -1}
      onClick={() => onSelect(tab)} onKeyDown={event => handleKey(event, index)}>
      {Icon && <Icon size={17} aria-hidden="true" />}{name}
    </button>)}
  </div>;
}
