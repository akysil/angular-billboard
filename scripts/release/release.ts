import { run } from './run';

try {
    process.stdout.write(`${run({ args: process.argv.slice(2) })}\n`);
} catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
}
