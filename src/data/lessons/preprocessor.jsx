import {
  CodeExample, SyntaxBlock, DefinitionBlock, CommonMistakesCallout, BestPracticesCallout,
  PracticeSection, VivaSection,
} from '../../components/lesson';
import { preprocessorTopics } from '../preprocessor.js';

export const preprocessorLessons = Object.fromEntries(preprocessorTopics.map((topic) => [topic.id, {
  topicId: topic.id,
  sections: [
    { id: 'overview', title: 'Overview', content: <DefinitionBlock term={topic.title} definition={topic.summary} /> },
    { id: 'syntax', title: 'Syntax', content: <SyntaxBlock>{topic.syntax}</SyntaxBlock> },
    { id: 'worked-example', title: 'Worked Example', content: <>
      {topic.files?.map(({ name, code }) => <CodeExample key={name} title={name} code={code} />)}
      <CodeExample title="main.c" code={topic.code} output={topic.output} notes={topic.notes}
        explanation={<ol>{topic.steps.map((step) => <li key={step}>{step}</li>)}</ol>} />
    </> },
    { id: 'mistakes-best-practices', title: 'Common Mistakes and Best Practices', content: <>
      <CommonMistakesCallout><ul>{topic.mistakes.map((mistake) => <li key={mistake}>{mistake}</li>)}</ul></CommonMistakesCallout>
      <BestPracticesCallout><p>{topic.best}</p></BestPracticesCallout>
    </> },
    { id: 'practice-viva', title: 'Practice and Viva', content: <>
      <PracticeSection questions={[{ difficulty: topic.difficulty === 'intermediate' ? 'Intermediate' : 'Beginner', question: topic.practice }]} />
      <VivaSection questions={[{ question: topic.viva[0], answer: topic.viva[1] }]} />
    </> },
  ],
}]));
