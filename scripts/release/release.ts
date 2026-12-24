import { main } from './main';

try {
    process.stdout.write(`${main({ args: process.argv.slice(2) })}\n`);
} catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
}
