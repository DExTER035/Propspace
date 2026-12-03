export type AppMode = 'seeker' | 'owner';

export type SeekerTab = 'home' | 'explore' | 'roommates' | 'messages' | 'profile';
export type OwnerTab = 'dashboard' | 'properties' | 'add-property' | 'inquiries';

export type NavigationTab = SeekerTab | OwnerTab;

export interface NavItem<T = NavigationTab> {
  id: T;
  label: string;
  href: string;
  badge?: number | string;
}
