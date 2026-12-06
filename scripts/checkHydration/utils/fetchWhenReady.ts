import { setTimeout as delay } from 'node:timers/promises';

import { SERVER_TIMEOUT_MS } from '../CONSTANTS';

/** Retries until the freshly started server answers. */
export async function fetchWhenReady(url: string): Promise<string> {
    const deadline = Date.now() + SERVER_TIMEOUT_MS;

    for (;;) {
        try {
            const response = await fetch(url);

            return await response.text();
        } catch (error) {
            if (Date.now() > deadline) {
                throw new Error(`${url} did not answer within ${SERVER_TIMEOUT_MS} ms.`, { cause: error });
            }
            await delay(200);
        }
    }
}
