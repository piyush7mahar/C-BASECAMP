import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getBreadcrumb } from '../../utils/search';
import { getOrderedLessonTopics } from '../../data/lessons';

/**
 * Reusable lesson layout wrapper.
 * Provides: breadcrumbs, lesson context header, ON THIS PAGE sidebar,
 * Related Topics, end-of-lesson Previous/Next navigation.
 */
export default function LessonLayout({
  children,
  topic,
  searchEngine,
  sections = [],
  className = '',
}) {
  const related = topic.relatedIds
    .map((rid) => searchEngine.findById(rid))
    .filter(Boolean);

  const breadcrumbs = getBreadcrumb(topic, searchEngine);
  const toc = sections.filter((section) => section?.id && section?.title);
  const { hash = '' } = useLocation();
  const [activeId, setActiveId] = useState(toc[0]?.id || '');

  // --- Previous / Next navigation (only within detailed lessons) ---
  const orderedLessonTopics = getOrderedLessonTopics(searchEngine);
  const currentIndex = orderedLessonTopics.findIndex((t) => t.id === topic.id);
  const prevTopic = currentIndex > 0 ? orderedLessonTopics[currentIndex - 1] : null;
  const nextTopic =
    currentIndex >= 0 && currentIndex < orderedLessonTopics.length - 1
      ? orderedLessonTopics[currentIndex + 1]
      : null;

  useEffect(() => {
    if (!toc.length || typeof IntersectionObserver === 'undefined') return undefined;
    const nodes = toc.map(({ id }) => document.getElementById(id)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) setActiveId(visible[0].target.id);
      },
      { rootMargin: '-18% 0px -68% 0px', threshold: [0, 1] }
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [toc.map((item) => item.id).join('|')]);

  useEffect(() => {
    let id = hash.slice(1);
    try { id = decodeURIComponent(id); } catch { return; }
    if (!toc.some((section) => section.id === id)) return;
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'instant', block: 'start' });
      setActiveId(id);
    }
  }, [hash, topic.id, sections]);

  const jumpTo = (event, id) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    target.focus({ preventScroll: true });
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
    // Preserve React Router's history state instead of resetting its location key.
    window.history.replaceState(window.history.state, '', `#${encodeURIComponent(id)}`);
    setActiveId(id);
  };


  return (
    <div className={`page topic-page lesson-page ${className}`}>
      <div className="lesson-atmosphere" aria-hidden="true">
        <span className="lesson-ridge lesson-ridge-back" />
        <span className="lesson-ridge lesson-ridge-front" />
        <span className="lesson-contours" />
      </div>

      <nav className="topic-breadcrumbs lesson-breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li><Link to="/">Home</Link></li>
          {breadcrumbs.map((crumb, idx) => (
            <li key={idx}>
              {idx === breadcrumbs.length - 1 ? (
                <span aria-current="page">{crumb}</span>
              ) : (
                <Link to={`/search?q=${encodeURIComponent(crumb)}`}>{crumb}</Link>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <div className="lesson-doc-layout">
        <article className="topic-content lesson-content">
          <header className="topic-header lesson-header">
            {/* Lesson context: category/topic hierarchy */}
            {topic.category && (
              <p className="lesson-context">
                {topic.category} / <span>{topic.title}</span>
              </p>
            )}
            <div className="topic-meta lesson-meta">
              <span className="topic-type-badge">{topic.type}</span>
              <span className="topic-category">{topic.category}</span>
              <span className="topic-difficulty">{topic.difficulty}</span>
            </div>
            <h1>{topic.title}</h1>
            <p className="topic-description">{topic.description}</p>
          </header>

          <div className="topic-body lesson-body">{children}</div>

          <section className="lesson-completion" aria-labelledby="continue-learning-title">
            <div className="lesson-completion-heading">
              <p className="lesson-completion-kicker">LESSON COMPLETE</p>
              <h2 id="continue-learning-title" className="lesson-completion-title">Continue learning</h2>
              <p className="lesson-completion-subtitle">
                Move through the detailed C lessons, or explore another topic when you are ready.
              </p>
            </div>

            <nav className="lesson-nav" aria-label="Previous and next lessons">
              {prevTopic ? (
                <Link to={prevTopic.route || `/topic/${prevTopic.id}`} className="lesson-nav-item lesson-nav-prev">
                  <span className="lesson-nav-label">← Previous</span>
                  <span className="lesson-nav-title">{prevTopic.title}</span>
                  {prevTopic.category && <span className="lesson-nav-category">{prevTopic.category}</span>}
                </Link>
              ) : <span className="lesson-nav-spacer" aria-hidden="true" />}

              {nextTopic ? (
                <Link to={nextTopic.route || `/topic/${nextTopic.id}`} className="lesson-nav-item lesson-nav-next">
                  <span className="lesson-nav-label">Next →</span>
                  <span className="lesson-nav-title">{nextTopic.title}</span>
                  {nextTopic.category && <span className="lesson-nav-category">{nextTopic.category}</span>}
                </Link>
              ) : <span className="lesson-nav-spacer" aria-hidden="true" />}
            </nav>

            <div className="lesson-completion-links">
              <Link to="/search">Search the reference</Link>
              <span aria-hidden="true">·</span>
              <Link to="/explore">Explore all topics</Link>
            </div>
          </section>

        </article>

        <aside className="lesson-sidebar" aria-label="Lesson navigation">
          {toc.length > 0 && (
            <nav className="lesson-toc" aria-label="On this page">
              <p className="lesson-sidebar-label">ON THIS PAGE</p>
              <ol>
                {toc.map(({ id, title }) => (
                  <li key={id}>
                    <a
                      href={`#${id}`}
                      className={activeId === id ? 'active' : ''}
                      aria-current={activeId === id ? 'location' : undefined}
                      onClick={(event) => jumpTo(event, id)}
                    >
                      {title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          {related.length > 0 && (
            <section className="lesson-sidebar-related" aria-labelledby="related-topics-label">
              <p id="related-topics-label" className="lesson-sidebar-label">RELATED TOPICS</p>
              <div className="lesson-related-links">
                {related.slice(0, 4).map((rel) => (
                  <Link key={rel.id} to={rel.route || `/topic/${rel.id}`}>
                    <span className="related-topic-copy">
                      <span className="related-topic-title">{rel.title}</span>
                      <small className="related-topic-category">{rel.category}</small>
                    </span>
                    <span className="related-topic-arrow" aria-hidden="true">→</span>
                  </Link>
                ))}
              </div>
              {related.length > 4 && (
                <Link
                  to={`/search?q=${encodeURIComponent(topic.category)}`}
                  className="lesson-related-more"
                >
                  View all related <span aria-hidden="true">→</span>
                </Link>
              )}
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}