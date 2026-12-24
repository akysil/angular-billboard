import { compileSamples } from './compileSamples';

try {
    process.stdout.write(`${compileSamples({ markdownFile: 'README.md', projectDir: 'dist/readme-samples' })}\n`);
} catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
}
