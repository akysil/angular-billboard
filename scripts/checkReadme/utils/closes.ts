/**
 * Whether a fence line closes an open block.
 *
 * @param opening - The fence that opened the block.
 * @param fence - The fence of the line, empty when the line has none.
 * @param info - The info string after the fence.
 * @returns Whether the line closes the block.
 */
export function closes(opening: string, fence: string, info: string): boolean {
    return fence.startsWith(opening) && !info.trim();
}
