
export enum Category {
  WORK = 'Trabalho',
  PERSONAL = 'Pessoal',
  HEALTH = 'Saúde',
  STUDY = 'Estudos',
  FINANCE = 'Financeiro'
}

export interface Task {
  id: string;
  title: string;
  category: Category;
  completed: boolean;
  dueDate?: string;
  priority: 'baixa' | 'media' | 'alta';
}

export interface Habit {
  id: string;
  name: string;
  streak: number;
  completedToday: boolean;
  frequency: string;
}

export interface WeeklyGoal {
  id: string;
  title: string;
  progress: number;
  target: number;
  unit: string;
}

export interface AIInsight {
  summary: string;
  suggestions: string[];
  productivityScore: number;
}
