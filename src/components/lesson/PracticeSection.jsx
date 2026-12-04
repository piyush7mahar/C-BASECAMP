/**
 * PracticeSection component
 * Renders practice questions organized by difficulty level
 */
export default function PracticeSection({ questions, title = 'Practice Questions', className = '' }) {
  if (!questions || questions.length === 0) return null;

  const difficulties = ['Beginner', 'Intermediate', 'Challenge'];

  return (
    <section className={`practice-section ${className}`}>
      <h2>{title}</h2>
      <p className="practice-intro">
        Test your understanding with these exercises. No automated judge — write the code yourself and verify it compiles and runs correctly.
      </p>

      {difficulties.map((difficulty) => {
        const filtered = questions.filter((q) => q.difficulty === difficulty);
        if (filtered.length === 0) return null;

        return (
          <div key={difficulty} className="difficulty-group">
            <h3 className="difficulty-heading">
              <span className="difficulty-badge">{difficulty}</span>
            </h3>
            <ol className="practice-list">
              {filtered.map((q, idx) => (
                <li key={idx} className="practice-item">
                  <p>{q.question}</p>
                  {q.hint && <p className="practice-hint"><strong>Hint:</strong> {q.hint}</p>}
                </li>
              ))}
            </ol>
          </div>
        );
      })}
    </section>
  );
}

/**
 * Viva/Interview questions section
 */
export function VivaSection({ questions, title = 'Viva / Interview Questions', className = '' }) {
  if (!questions || questions.length === 0) return null;

  return (
    <section className={`viva-section ${className}`}>
      <h2>{title}</h2>
      <p className="viva-intro">
        Conceptual questions commonly asked in C programming interviews and oral exams.
      </p>
      <ol className="viva-list">
        {questions.map((q, idx) => (
          <li key={idx} className="viva-item">
            <p className="viva-question">{q.question}</p>
            {q.answer && (
              <details className="viva-answer">
                <summary>Show Answer</summary>
                <div className="viva-answer-content">{q.answer}</div>
              </details>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}