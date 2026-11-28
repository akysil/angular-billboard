import { compileSamples } from './readme-samples';

try {
    process.stdout.write(`${compileSamples('README.md', 'dist/readme-samples')}\n`);
} catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
}
