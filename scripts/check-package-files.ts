import { checkPackageFiles } from './package-files';

try {
    process.stdout.write(`${checkPackageFiles('dist/angular-billboard')}\n`);
} catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
}
