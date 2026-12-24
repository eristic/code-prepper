import { useEffect, useState } from 'react';
import Catalog from './pages/Catalog';
import Workspace from './pages/Workspace';
import Summary from './pages/Summary';
import { getQuestion } from './questions';

// Routes: #/  ·  #/q/<id>  ·  #/q/<id>/summary
function useHashRoute(): string[] {
  const read = () => window.location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const [parts, setParts] = useState(read);
  useEffect(() => {
    const onChange = () => setParts(read());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return parts;
}

export default function App() {
  const [section, id, sub] = useHashRoute();
  const question = section === 'q' && id ? getQuestion(id) : undefined;

  if (question && sub === 'summary') return <Summary key={question.id} question={question} />;
  if (question) return <Workspace key={question.id} question={question} />;
  return <Catalog />;
}
