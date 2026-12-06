export type ProjectArt = 'reservation' | 'layers' | 'pipeline'

export interface Project {
  id: string
  name: string
  /** Say where the project really is. Never "Complete" until it is. */
  status: string
  summary: string
  /** Leave empty until confirmed; the card then says so. */
  technologies: string[]
  note?: string
  art: ProjectArt
  /** Put files in public/projects/ and list them as 'projects/name.webp'. */
  screenshots: { src: string; alt: string }[]
  githubUrl?: string
  demoUrl?: string
}

// REVIEW BEFORE PUBLISHING: LINOVA and Broo-Buddie details come from your own
// project notes, not the brief. Check each line is current and OK to be public.
export const projects: Project[] = [
  {
    id: 'chikwanha',
    name: 'Chikwanha Hotel Reservation System',
    status: 'Details to be confirmed',
    summary: 'A reservation system project for Chikwanha Hotel. A fuller write-up of its features and current stage is on the way.',
    technologies: [],
    art: 'reservation',
    screenshots: [],
  },
  {
    id: 'linova',
    name: 'LINOVA',
    status: 'In early development',
    summary:
      'A solo desktop AI assistant designed to run a language model locally and travel on an external drive. Planning documents are complete and the foundations are being built.',
    technologies: ['C#', '.NET 8', 'WPF', 'Ollama / llamafile'],
    note: 'The diagram shows the planned layered architecture.',
    art: 'layers',
    screenshots: [],
  },
  {
    id: 'broo-buddie',
    name: 'Broo-Buddie AI',
    status: 'In development',
    summary:
      'A collaborative AI assistant project that works with Shonglish, the everyday mix of Shona and English. My part is the core: translation, intent classification and language model handling. Version 1 is text-first; voice is planned for later.',
    technologies: ['Local language models', 'Ollama / llamafile', 'Phi-3 Mini', 'Llama 3.2'],
    note: 'The diagram shows how the core handles a message.',
    art: 'pipeline',
    screenshots: [],
  },
]
