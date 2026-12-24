import type {
  MissionAssignmentStatus,
  MissionCategoryCode,
} from '../features/gamification/gamification-client';
import type { ResourceCategoryCode } from '../features/resources-surveys-recovery/sprint4-client';

export const STATUS_LABELS: Record<MissionAssignmentStatus, string> = {
  available: 'Disponible',
  accepted: 'Aceptada',
  in_progress: 'En progreso',
  paused: 'En pausa',
  completed: 'Completada',
  skipped: 'Pospuesta',
};

export const CATEGORY_LABELS: Record<MissionCategoryCode, string> = {
  PLANNING: 'Planificación',
  STUDY_HABITS: 'Hábitos de estudio',
  ACADEMIC_SUPPORT: 'Apoyo académico',
  WELLBEING_BALANCE: 'Bienestar',
  CAMPUS_INTEGRATION: 'Vida universitaria',
};

export const RESOURCE_LABELS: Record<ResourceCategoryCode, string> =
  CATEGORY_LABELS;
