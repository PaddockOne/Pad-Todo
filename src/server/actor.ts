import { AsyncLocalStorage } from 'node:async_hooks';
export interface Actor {
  id: string;
  login: string;
}
export const actorContext = new AsyncLocalStorage<Actor>();
