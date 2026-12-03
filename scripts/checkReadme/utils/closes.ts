export function closes(opening: string, fence: string, info: string): boolean {
    return fence.startsWith(opening) && !info.trim();
}
