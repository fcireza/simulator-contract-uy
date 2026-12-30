import type { ReactNode } from 'react';
import { Byline, Disclaimer, Sources } from './Article';
import Link from '../../routing/Link';
import { useLocale } from '../../routing/router';
import { pathFor, type Page } from '../../seo/routes';
import type { SourceLink } from '../../data/guideData';

const TEXT = {
  es: { sources: 'Fuentes', more: 'Seguí leyendo' },
  en: { sources: 'Sources', more: 'Read next' },
};

export function TopicSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-8 space-y-4 rounded-2xl border border-line bg-surface p-6">
      <h2 className="font-round text-2xl font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

interface TopicPageProps {
  title: string;
  /** The short answer, before any detail */
  answer: ReactNode;
  sources: SourceLink[];
  links: [Page, label: string][];
  children: ReactNode;
}

export default function TopicPage({ title, answer, sources, links, children }: TopicPageProps) {
  const locale = useLocale();
  const text = TEXT[locale];

  return (
    <article className="mx-auto max-w-4xl pt-6 text-muted">
      <div className="mb-10 text-center">
        <h1 className="mb-4 font-round text-3xl font-bold text-ink sm:text-4xl">{title}</h1>
        <div className="mx-auto max-w-2xl space-y-3 text-lg">{answer}</div>
        <Byline />
      </div>

      {children}

      <TopicSection title={text.sources}>
        <Sources links={sources} />
      </TopicSection>

      <TopicSection title={text.more}>
        <ul>
          {links.map(([page, label]) => (
            <li key={page}>
              <Link
                to={pathFor(page, locale)}
                className="inline-flex min-h-11 items-center font-semibold text-key underline underline-offset-4"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </TopicSection>

      <Disclaimer subject="page" />
    </article>
  );
}
