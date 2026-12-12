import contextMd from "./CONTEXT.md?raw";
import { CONTENT_IDEAS, DEFAULT_SCHEDULE_MAP } from "./contentIdeas";
import { OPERATIONS_DATA } from "./operationsData";
import { PROFILE } from "./profile";
import { REPORT_DATA } from "./reportData";

export const KNOWLEDGE_BUNDLE = {
  profile: PROFILE,
  reportData: REPORT_DATA,
  contentIdeas: CONTENT_IDEAS,
  defaultScheduleMap: DEFAULT_SCHEDULE_MAP,
  operationsData: OPERATIONS_DATA,
  contextMd,
};

export default KNOWLEDGE_BUNDLE;
