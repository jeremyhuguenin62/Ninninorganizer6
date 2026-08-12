export const DOW_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];

export const MOIS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
];

export const CHAT_AVATARS = [
  { id: 'cat1', name: 'Ninnin', emoji: '🐱' },
  { id: 'cat2', name: 'Félix', emoji: '😸' }
];

export const DEFAULT_CATEGORIES = ['Travail', 'Perso', 'Urgent'];

export const DEFAULT_WORK_RHYTHM = '5/2';

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

export function monthGrid(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDay = (firstDay.getDay() + 6) % 7;
  
  const grid: (number | null)[] = [];
  for (let i = 0; i < startingDay; i++) {
    grid.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    grid.push(i);
  }
  return grid;
}

export function fmtDate(d: Date | string): string {
  const date = typeof d === 'string' ? new Date(d) : d;
  return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export function formatShortDate(d: Date | string): string {
  return fmtDate(d);
}

export function parseDate(str: string): Date {
  return new Date(str);
}

export function isWorkDay(d: Date): boolean {
  const day = d.getDay();
  return day !== 0 && day !== 6;
}

export function isoWeekNumber(d: Date): number {
  const date = new Date(d.getTime());
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 3 - ((date.getDay() + 6) % 7));
  const week1 = new Date(date.getFullYear(), 0, 4);
  return 1 + Math.round(((date.getTime() - week1.getTime()) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7);
}

export function catColor(cat: string): string {
  switch (cat) {
    case 'Travail': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
    case 'Perso': return 'bg-purple-500/10 text-purple-500 border-purple-500/20';
    case 'Urgent': return 'bg-red-500/10 text-red-500 border-red-500/20';
    default: return 'bg-gray-500/10 text-gray-500 border-gray-500/20';
  }
}

export function catIcon(cat: string): string {
  switch (cat) {
    case 'Travail': return '💼';
    case 'Perso': return '🏠';
    case 'Urgent': return '⚡';
    default: return '📌';
  }
}

export type Priority = 'low' | 'medium' | 'high';

export interface Note {
  id: string;
  title: string;
  content: string;
  category: string;
  priority: Priority;
  pinned: boolean;
  inTrash: boolean;
  createdAt: string;
  updatedAt: string;
}

export function useNinninStore() {
  const getNotes = (): Note[] => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem('ninnin-notes');
    return saved ? JSON.parse(saved) : [];
  };

  const saveNotes = (notes: Note[]) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('ninnin-notes', JSON.stringify(notes));
    }
  };

  return {
    notes: getNotes(),
    addNote: (noteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt' | 'pinned' | 'inTrash'>) => {
      const notes = getNotes();
      const newNote: Note = {
        ...noteData,
        id: uid(),
        pinned: false,
        inTrash: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      saveNotes([newNote, ...notes]);
    },
    updateNote: (id: string, noteData: Partial<Note>) => {
      const notes = getNotes().map((n) =>
        n.id === id ? { ...n, ...noteData, updatedAt: new Date().toISOString() } : n
      );
      saveNotes(notes);
    },
    deleteNote: (id: string) => {
      const notes = getNotes().map((n) =>
        n.id === id ? { ...n, inTrash: true, updatedAt: new Date().toISOString() } : n
      );
      saveNotes(notes);
    },
    restoreNote: (id: string) => {
      const notes = getNotes().map((n) =>
        n.id === id ? { ...n, inTrash: false, updatedAt: new Date().toISOString() } : n
      );
      saveNotes(notes);
    },
    permanentDeleteNote: (id: string) => {
      const notes = getNotes().filter((n) => n.id !== id);
      saveNotes(notes);
    },
    togglePin: (id: string) => {
      const notes = getNotes().map((n) =>
        n.id === id ? { ...n, pinned: !n.pinned, updatedAt: new Date().toISOString() } : n
      );
      saveNotes(notes);
    },
  };
}
