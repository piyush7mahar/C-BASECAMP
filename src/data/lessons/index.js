/**
 * Lesson Content Index
 * Maps topic IDs to detailed lesson content modules
 * This is the bridge between search-index topics and educational content
 */

import { fundamentalsLessons } from './fundamentals.jsx';
import { dataTypeLessons } from './dataTypes.jsx';
import { operatorLessons } from './operators.jsx';
import { ioLessons } from './io.jsx';
import { controlFlowLessons } from './controlFlow.jsx';
import { expandedLessons } from './expanded.jsx';
import { preprocessorLessons } from './preprocessor.jsx';

/**
 * Combined lesson registry - maps topic ID to lesson content
 * Topic IDs must match existing search-index.json IDs
 */
export const lessonRegistry = {

  ...fundamentalsLessons,
  ...dataTypeLessons,
  ...operatorLessons,
  ...ioLessons,
  ...controlFlowLessons,
  ...expandedLessons,
  ...preprocessorLessons,
  'kw-sizeof': {
    ...dataTypeLessons['kw-sizeof'],
    sections: [
      ...dataTypeLessons['kw-sizeof'].sections,
      ...expandedLessons['op-sizeof'].sections.filter(({ id }) => ['worked-example', 'practice-viva'].includes(id)),
    ],
  },
};

/**
 * Check if a topic has detailed lesson content
 */
export function hasDetailedLesson(topicId) {
  return Object.hasOwn(lessonRegistry, topicId);
}

/**
 * Get detailed lesson content for a topic
 */
export function getLesson(topicId) {
  return hasDetailedLesson(topicId) ? lessonRegistry[topicId] : null;
}

/**
 * Get all topic IDs that have detailed lessons
 */
export function getLessonTopicIds() {
  return Object.keys(lessonRegistry);
}

/**
 * Get lesson topics ordered by their position in the search index.
 * Only includes topics that exist in both the lesson registry and search index.
 * Each entry: { id, title, category, route, type }
 */
export function getOrderedLessonTopics(searchEngine) {
  const lessonTopicIds = new Set(getLessonTopicIds());
  const topics = [];

  for (const item of searchEngine.index) {
    if (lessonTopicIds.has(item.id)) {
      topics.push({
        id: item.id,
        title: item.title,
        category: item.category,
        route: item.route,
        type: item.type,
      });
    }
  }

  return topics;
}