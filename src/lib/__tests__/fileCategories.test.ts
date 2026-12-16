import { describe, it, expect } from 'vitest'
import { categorizeFile } from '../fileCategories'

describe('categorizeFile', () => {
  it.each([
    [
      'December_16_2026_16_39_53_failed_execution_forward_line_4_segment_1_work_plan_request.json',
      'Failed executions',
    ],
    [
      'trajectory_logs/2026-12-16T21:41:18.689534Z_gp20hl_realtime_trajectory.json',
      'Realtime trajectories',
    ],
    [
      'December_16_2026_16_39_53_forward_line_47_segment_1_work_plan_request.json',
      'Work plans',
    ],
    [
      'December_16_2026_16_39_55_line_48_segment_0_attempt_0_approach_hover_plan_request.json',
      'Approach & retreat plans',
    ],
    [
      'December_16_2026_16_39_55_line_48_retreat_plan_request.json',
      'Approach & retreat plans',
    ],
    [
      'December_16_2026_16_39_55_go_home_arm_to_home_plan_request.json',
      'Other motion plans',
    ],
    ['December_16_2026_16_33_52_mls_processed.pcd', 'Point clouds'],
    ['December_16_2026_16_33_52_obstacle-store_config.json', 'Configs'],
    [
      'December_16_2026_16_33_52_multi_position_switch_joint_position_goal_3.json',
      'Joint positions',
    ],
    ['December_16_2026_16_33_52_imaging_cam_pose_in_world_2.json', 'Other'],
  ])('%s → %s', (fileName, expected) => {
    expect(categorizeFile(fileName)).toBe(expected)
  })
})
