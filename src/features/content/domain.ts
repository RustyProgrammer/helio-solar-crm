export interface Project {
  id: string;
  title: string;
  location: string;
  power: string;
  type: string;
  visible: boolean;
}
export interface SiteContent {
  eyebrow: string;
  headline: string;
  description: string;
  email: string;
  area: string;
  projects: Project[];
}
export function validateContent(content: SiteContent) {
  if (!content.headline.trim() || !content.description.trim())
    throw new Error('Titlul și descrierea sunt obligatorii.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(content.email)) throw new Error('Introdu un email valid.');
}
