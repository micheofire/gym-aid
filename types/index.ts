export interface ExerciseSet {
  weight: number;
  reps: number;
}

export interface Exercise {
  name: string;
  sets: ExerciseSet[];
}

export interface Session {
  id: number;
  user_id: string;
  created_at: string;
  date: string;
  day: string;
  note: string | null;
  exercises: Exercise[];
}

export interface BodyWeightEntry {
  id: number;
  user_id: string;
  created_at: string;
  date: string;
  weight: number;
}

export interface WorkoutDay {
  id: number;
  user_id: string;
  day: string;
  label: string;
  focus: string;
  color: string;
  sort_order: number;
  exercises?: WorkoutExercise[];
}

export interface WorkoutExercise {
  id: number;
  user_id: string;
  day_id: number;
  name: string;
  sort_order: number;
}

export interface PersonalBest {
  exercise: string;
  weight: number;
  reps: number;
  date: string;
  isNew: boolean;
}

export interface DayColor {
  [key: string]: string;
}
