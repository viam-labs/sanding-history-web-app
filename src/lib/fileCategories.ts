/** Ordered: a file belongs to the first category whose pattern matches its name. */
export const FILE_CATEGORIES = [
  { label: 'Failed executions', pattern: /failed_execution_/ },
  { label: 'Realtime trajectories', pattern: /realtime_trajectory/ },
  { label: 'Work plans', pattern: /work_plan_request/ },
  {
    label: 'Approach & retreat plans',
    pattern: /(approach_\w+|retreat)_plan_request/,
  },
  { label: 'Other motion plans', pattern: /plan_request/ },
  { label: 'Point clouds', pattern: /\.pcd$/ },
  { label: 'Configs', pattern: /config\.json$/ },
  { label: 'Joint positions', pattern: /joint_position/ },
] as const

export const OTHER_CATEGORY = 'Other'

export type FileCategory =
  | (typeof FILE_CATEGORIES)[number]['label']
  | typeof OTHER_CATEGORY

export const categorizeFile = (fileName: string): FileCategory =>
  FILE_CATEGORIES.find(({ pattern }) => pattern.test(fileName))?.label ??
  OTHER_CATEGORY
