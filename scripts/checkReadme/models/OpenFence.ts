export interface OpenFence {
    code: string[];
    fence: string;
    indent: number;
    language: 'html' | 'ts';
    line: number;
    path: string;
}
