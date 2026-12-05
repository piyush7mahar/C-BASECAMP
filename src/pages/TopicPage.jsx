import { useParams, Link } from 'react-router-dom';
import { getCategoryUrl } from '../data/exploreCategories.js';
import { getLesson } from '../data/lessons';
import LessonLayout from '../components/lesson/LessonLayout';
import { LessonSection } from '../components/lesson';
import '../styles/lesson-responsive.css';

/**
 * Renders a lesson section from the lesson data
 */
function renderLessonSection(section) {
  const { id, title, level = 2, content } = section;
  return (
    <LessonSection key={id} id={id} title={title} level={level}>
      {content}
    </LessonSection>
  );
}

/**
 * Renders the detailed lesson content
 */
function DetailedLesson({ lesson }) {
  if (!lesson || !lesson.sections) {
    return <p>Lesson content not available.</p>;
  }

  return (
    <>
      {lesson.sections.map(renderLessonSection)}
    </>
  );
}

/**
 * Renders the fallback reference page (original TopicPage content)
 */
function ReferencePage({ topic, searchEngine }) {
  const related = topic.relatedIds
    .map((rid) => searchEngine.findById(rid))
    .filter(Boolean);

  return (
    <div className="page topic-page">
      <nav className="topic-breadcrumbs" aria-label="Breadcrumb">
        <ol>
          <li><Link to="/">Home</Link></li>
          <li><Link to={getCategoryUrl(topic.category)}>{topic.category}</Link></li>
          <li>{topic.title}</li>
        </ol>
      </nav>

      <article className="topic-content">
        <header className="topic-header">
          <div className="topic-meta">
            <span className="topic-type-badge">{topic.type}</span>
            <span className="topic-category">{topic.category}</span>
            <span className="topic-difficulty">{topic.difficulty}</span>
          </div>
          <h1>{topic.title}</h1>
          <p className="topic-description">{topic.description}</p>
        </header>

        {topic.prototype && (
          <div className="topic-prototype">
            <h3>Prototype</h3>
            <pre>{topic.prototype}</pre>
            {topic.header && <span className="proto-header">Header: <code>{topic.header}</code></span>}
          </div>
        )}

        <div className="topic-body">
          <section className="topic-section">
            <h2>Overview</h2>
            <p>{topic.content}</p>
          </section>
        </div>

        {related.length > 0 && (
          <section className="topic-related">
            <h2>Related Topics</h2>
            <div className="related-grid">
              {related.map((rel) => (
                <Link key={rel.id} to={rel.route || `/topic/${rel.id}`} className="related-card">
                  <span className="related-type">{rel.type}</span>
                  <h4>{rel.title}</h4>
                  <p>{rel.category}</p>
                </Link>
              ))}
            </div>
          </section>
        )}

        <div className="topic-actions">
          <Link to="/search" className="btn-outline">← Back to search</Link>
          <Link to="/explore" className="btn-outline">Explore all topics</Link>
        </div>
      </article>
    </div>
  );
}

export default function TopicPage({ searchEngine }) {
  const { id } = useParams();
  const item = searchEngine.findById(id);

  if (!item) {
    return (
      <div className="page topic-page">
        <div className="not-found-topic">
          <h1>Topic not found</h1>
          <p>We couldn't find a topic with ID "{id}".</p>
          <Link to="/search" className="btn">Go to Search</Link>
        </div>
      </div>
    );
  }

  // Check if detailed lesson exists for this topic
  const lesson = getLesson(id);

  if (lesson) {
    return (
      <LessonLayout topic={item} searchEngine={searchEngine} sections={lesson.sections}>
        <DetailedLesson lesson={lesson} />
      </LessonLayout>
    );
  }

  return <ReferencePage topic={item} searchEngine={searchEngine} />;
}
