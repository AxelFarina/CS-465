import { InjectionToken } from '@angular/core';

// Lets other classes inject the browser's local storage
export const BROWSER_STORAGE = new InjectionToken<Storage>('Browser Storage', {
  providedIn: 'root',
  factory: () => localStorage
});
