/**
 * Funciones de acompañamiento: pasos marcados, puntos extra, avatar, misiones
 * propias, utilidad de recursos, "Sobre mí" y cómo se ha sentido cada día.
 *
 * Sin servidor se guardan en este dispositivo. Con servidor se guardan allí y
 * no se escriben en el dispositivo. No guarda tokens.
 */
export interface AvatarChoice {
  skin: string;
  hair: string;
  shirt: string;
  accessory: 'none' | 'glasses' | 'cap';
}

export interface OwnMission {
  id: string;
  title: string;
  steps: string[];
  done: boolean[];
}

export const MOODS = [
  { value: 1, label: 'Muy mal' },
  { value: 2, label: 'Mal' },
  { value: 3, label: 'Regular' },
  { value: 4, label: 'Bien' },
  { value: 5, label: 'Muy bien' },
] as const;

export type MoodValue = (typeof MOODS)[number]['value'];

export interface FeelingEntry {
  date: string;
  /** null: eligió no responder ese día. */
  mood: MoodValue | null;
  note: string;
}

export interface CompanionState {
  checkedSteps: Record<string, number[]>;
  dailyDone: Record<string, DailyCode[]>;
  points: number;
  avatar: AvatarChoice;
  ownMissions: OwnMission[];
  usefulVotes: Record<string, boolean>;
  viewedResources: string[];
  recoveries: number;
  aboutMe: Record<string, string[]>;
  feelings: FeelingEntry[];
}

export const DAILY_TASKS = {
  ENTER: { label: 'Entrar hoy', points: 5 },
  STEP: { label: 'Completar un paso', points: 10 },
  MISSION: { label: 'Terminar una misión', points: 20 },
  ABOUT_ME: { label: 'Responder una pregunta sobre ti', points: 10 },
  STREAK: { label: 'Tres días activos esta semana', points: 30 },
} as const;

export type DailyCode = keyof typeof DAILY_TASKS;

const DEFAULT_STATE: CompanionState = {
  checkedSteps: {},
  dailyDone: {},
  points: 0,
  avatar: {
    skin: '#C98E63',
    hair: '#2B211C',
    shirt: '#2251CB',
    accessory: 'none',
  },
  ownMissions: [],
  usefulVotes: {},
  viewedResources: [],
  recoveries: 0,
  aboutMe: {},
  feelings: [],
};

const STORAGE_PREFIX = 'vivu:companion:';

export function todayKey(now = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export class CompanionClient {
  private cache = new Map<string, CompanionState>();
  private listeners = new Set<() => void>();
  private remoteSave: ((state: CompanionState) => void) | null = null;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /** Con servidor: cada cambio se envía y no se escribe en el dispositivo. */
  connect(
    userId: string,
    remoteState: Partial<CompanionState> | null,
    save: (state: CompanionState) => void,
  ): void {
    this.remoteSave = save;
    this.cache.set(userId, { ...DEFAULT_STATE, ...(remoteState ?? {}) });
    this.emit();
  }

  disconnect(): void {
    this.remoteSave = null;
    this.cache.clear();
    this.emit();
  }

  getState(userId: string): CompanionState {
    let state = this.cache.get(userId);
    if (!state) {
      state = this.load(userId);
      this.cache.set(userId, state);
    }
    return state;
  }

  claimDaily(userId: string, code: DailyCode): void {
    const state = this.getState(userId);
    const today = todayKey();
    const done = state.dailyDone[today] ?? [];
    if (done.includes(code)) return;
    this.save(userId, {
      ...state,
      points: state.points + DAILY_TASKS[code].points,
      dailyDone: { ...state.dailyDone, [today]: [...done, code] },
    });
  }

  toggleStep(userId: string, missionCode: string, index: number): void {
    const state = this.getState(userId);
    const current = state.checkedSteps[missionCode] ?? [];
    const checked = current.includes(index);
    this.save(userId, {
      ...state,
      checkedSteps: {
        ...state.checkedSteps,
        [missionCode]: checked
          ? current.filter((i) => i !== index)
          : [...current, index],
      },
    });
    if (!checked) this.claimDaily(userId, 'STEP');
  }

  setAvatar(userId: string, avatar: AvatarChoice): void {
    this.save(userId, { ...this.getState(userId), avatar });
  }

  addOwnMission(userId: string, title: string, steps: string[]): boolean {
    const cleanTitle = title.trim();
    const cleanSteps = steps.map((s) => s.trim()).filter(Boolean);
    if (!cleanTitle || cleanSteps.length === 0) return false;
    const state = this.getState(userId);
    this.save(userId, {
      ...state,
      ownMissions: [
        ...state.ownMissions,
        {
          id: `OWN-${Date.now()}-${state.ownMissions.length}`,
          title: cleanTitle,
          steps: cleanSteps,
          done: cleanSteps.map(() => false),
        },
      ],
    });
    return true;
  }

  toggleOwnStep(userId: string, missionId: string, index: number): void {
    const state = this.getState(userId);
    let checkedNow = false;
    const ownMissions = state.ownMissions.map((mission) => {
      if (mission.id !== missionId) return mission;
      const done = mission.done.map((value, i) =>
        i === index ? !value : value,
      );
      checkedNow = done[index] === true;
      return { ...mission, done };
    });
    this.save(userId, { ...state, ownMissions });
    if (checkedNow) this.claimDaily(userId, 'STEP');
  }

  removeOwnMission(userId: string, missionId: string): void {
    const state = this.getState(userId);
    this.save(userId, {
      ...state,
      ownMissions: state.ownMissions.filter((m) => m.id !== missionId),
    });
  }

  viewResource(userId: string, code: string): void {
    const state = this.getState(userId);
    if (state.viewedResources.includes(code)) return;
    this.save(userId, {
      ...state,
      viewedResources: [...state.viewedResources, code],
    });
  }

  voteUseful(userId: string, code: string, useful: boolean): void {
    const state = this.getState(userId);
    this.save(userId, {
      ...state,
      usefulVotes: { ...state.usefulVotes, [code]: useful },
    });
  }

  recordRecovery(userId: string): void {
    const state = this.getState(userId);
    this.save(userId, { ...state, recoveries: state.recoveries + 1 });
  }

  answerAboutMe(userId: string, questionId: string, answers: string[]): void {
    const state = this.getState(userId);
    this.save(userId, {
      ...state,
      aboutMe: { ...state.aboutMe, [questionId]: answers },
    });
    if (answers.length > 0) this.claimDaily(userId, 'ABOUT_ME');
  }

  /** Una respuesta por día; la nueva reemplaza a la anterior. */
  recordFeeling(userId: string, mood: MoodValue | null, note = ''): void {
    const state = this.getState(userId);
    const date = todayKey();
    this.save(userId, {
      ...state,
      feelings: [
        ...state.feelings.filter((entry) => entry.date !== date),
        { date, mood, note: note.trim().slice(0, 280) },
      ].slice(-60),
    });
  }

  clearFeelings(userId: string): void {
    this.save(userId, { ...this.getState(userId), feelings: [] });
  }

  /** Se llama al retirar el consentimiento. */
  clearPersonalContext(userId: string): void {
    this.save(userId, {
      ...this.getState(userId),
      aboutMe: {},
      feelings: [],
    });
  }

  reset(): void {
    this.remoteSave = null;
    this.cache.clear();
    try {
      Object.keys(window.localStorage)
        .filter((key) => key.startsWith(STORAGE_PREFIX))
        .forEach((key) => window.localStorage.removeItem(key));
    } catch {
      // Sin almacenamiento disponible: solo se limpia la memoria.
    }
    this.emit();
  }

  private load(userId: string): CompanionState {
    try {
      const raw = window.localStorage.getItem(STORAGE_PREFIX + userId);
      if (raw) {
        return {
          ...DEFAULT_STATE,
          ...(JSON.parse(raw) as Partial<CompanionState>),
        };
      }
    } catch {
      // Datos ilegibles o almacenamiento bloqueado: se empieza de cero.
    }
    return DEFAULT_STATE;
  }

  private save(userId: string, state: CompanionState): void {
    this.cache.set(userId, state);
    if (this.remoteSave) {
      this.remoteSave(state);
    } else {
      try {
        window.localStorage.setItem(
          STORAGE_PREFIX + userId,
          JSON.stringify(state),
        );
      } catch {
        // Se conserva en memoria durante la sesión.
      }
    }
    this.emit();
  }

  private emit(): void {
    this.listeners.forEach((listener) => listener());
  }
}

export const defaultCompanionClient = new CompanionClient();
