import { useLocale } from '../../routing/router';

const TEXT = { es: ' (se abre en otra pestaña)', en: ' (opens in a new tab)' };

export default function NewTab() {
  return <span className="sr-only">{TEXT[useLocale()]}</span>;
}
