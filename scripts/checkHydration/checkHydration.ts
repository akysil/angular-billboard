import { run } from './run';

run({ appDir: process.argv[2] ?? '' }).then(
    (result) => process.stdout.write(`${result}\n`),
    (error: unknown) => {
        process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
        process.exitCode = 1;
    },
);
