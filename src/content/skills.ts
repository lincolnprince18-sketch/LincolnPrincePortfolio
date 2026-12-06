export type Glyph = 'build' | 'web' | 'test' | 'present'

export const capabilities: { title: string; text: string; glyph: Glyph }[] = [
  { title: 'Software Development', text: 'Building software applications and practical digital solutions.', glyph: 'build' },
  { title: 'Web Development', text: 'Designing and developing responsive web applications.', glyph: 'web' },
  { title: 'System Testing & Maintenance', text: 'Testing software, identifying issues, troubleshooting and maintaining systems.', glyph: 'test' },
  { title: 'Technical Project Presentation', text: 'Explaining, demonstrating and presenting software projects professionally.', glyph: 'present' },
]

// No levels or percentages on purpose: the list says what, not how much.
export const skillGroups = [
  { name: 'Programming languages', items: ['C', 'C#', 'Java', 'Python', 'JavaScript'] },
  { name: 'Web development', items: ['HTML5', 'CSS3', 'ASP.NET Core'] },
  { name: 'Frameworks and technologies', items: ['.NET', '.NET Framework', 'Modern .NET', 'Entity Framework Core'] },
  { name: 'Engineering practices', items: ['Software Development', 'System Testing', 'Software Maintenance', 'Debugging and Troubleshooting', 'Database Integration', 'Problem Solving'] },
  { name: 'Professional abilities', items: ['Technical Project Presentation', 'Project Demonstration', 'Technical Communication'] },
]
