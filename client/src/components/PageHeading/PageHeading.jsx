import { ChevronRight } from 'lucide-react';
import './PageHeading.css';

export function PageHeading({ parent, title }) {
  return <nav className="nx-page-heading" aria-label="Breadcrumb">
    <span>{parent}</span>
    <div className="nx-page-heading__current">
      <ChevronRight size={16} aria-hidden="true" />
      <h1 aria-current="page">{title}</h1>
    </div>
  </nav>;
}
