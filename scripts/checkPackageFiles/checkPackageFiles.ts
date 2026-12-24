import { main } from './main';

try {
    process.stdout.write(`${main({ packageDir: 'dist/angular-billboard' })}\n`);
} catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
}
