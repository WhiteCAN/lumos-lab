import { DatabaseIcon } from "lucide-react";
import { ReferencePage } from "@/components/reference-page";
import { SqlTopicContent } from "@/components/sql-topic-content";
import { getSqlTopic } from "@/lib/sql-topics";
import { getStudyMetadata } from "@/lib/study-pages";

const topic = getSqlTopic("where-having");
export const metadata = getStudyMetadata("/sql/where-having");
export default function Page() {
  return <ReferencePage pageHref="/sql/where-having" label="SQL · 직접 실행하며 비교"
    description={topic.description} icon={DatabaseIcon} colorClass="bg-emerald-50/70 dark:bg-emerald-950/20">
    <SqlTopicContent topic={topic} />
  </ReferencePage>;
}
