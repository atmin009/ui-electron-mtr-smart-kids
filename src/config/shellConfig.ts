/**
 * Shell configuration: register child apps that can be embedded.
 * - embedMode: 'iframe' = load from url (e.g. another React app served elsewhere)
 * - embedMode: 'component' = render a component registered in the shell (e.g. lazy import)
 */
export interface ChildAppDefinition {
  id: string;
  title: string;
  routePath: string;
  /** URL for iframe, or component key for component mode */
  source: string;
  embedMode: 'iframe' | 'component';
  /** Optional: emoji or icon key for Home grid card (e.g. "📚", "🎯") */
  icon?: string;
  /** Optional: ภาพปกการ์ด (Data URL จากอัปโหลด) */
  coverImage?: string;
}

export const shellConfig = {
  appName: 'Media Smart Kids',
  /** Default size for Smart TV (Full HD) */
  defaultViewport: { width: 1920, height: 1080 },
  childApps: [
    {
      id: 'learning',
      title: 'เรียนรู้',
      routePath: '/app/learning',
      source: 'https://app-learning.mtr4263.com/',
      embedMode: 'iframe',
      icon: '📚',
    },
    {
      id: 'quiz',
      title: 'แบบทดสอบ',
      routePath: '/app/quiz',
      source: '#',
      embedMode: 'iframe',
      icon: '🎯',
    },
    {
      id: 'progress',
      title: 'ความคืบหน้า',
      routePath: '/app/progress',
      source: '#',
      embedMode: 'iframe',
      icon: '📊',
    },
    {
      id: 'settings',
      title: 'ตั้งค่า',
      routePath: '/app/settings',
      source: '#',
      embedMode: 'component',
      icon: '⚙️',
    },
  ] as ChildAppDefinition[],
};
