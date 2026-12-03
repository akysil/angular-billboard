import { ANGULAR_MAJOR } from './ANGULAR_MAJOR';

/** The peer dependencies of a library on the release line the specs use. */
export const PEERS: Record<string, string> = { '@angular/core': `^${ANGULAR_MAJOR}.3.0`, 'billboard.js': '^4.0.0' };
