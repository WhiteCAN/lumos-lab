import sqlTopics from "./sql-topics.json" with { type: "json" };
export { sqlTopics };
export function getSqlTopic(slug: string) {
  const topic = sqlTopics.find(item => item.slug === slug);
  if (!topic) throw new Error(`등록되지 않은 SQL 주제: ${slug}`);
  return topic;
}
