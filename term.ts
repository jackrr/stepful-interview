export function init() {
  process.stdin.setRawMode(true);
  process.stdin.resume();

  // Cleanup on exit
  process.on("exit", () => {
    process.stdin.setRawMode(false);
  });

  // Handle Ctrl+C
  process.on("SIGINT", () => {
    process.stdin.setRawMode(false);
    process.exit();
  });
}

export async function clear() {
  await Bun.stdout.write("\x1B[2J\x1B[H");
}

function parseKey(chunk: Buffer) {
  const bytes = new Uint8Array(chunk);

  // Single byte keys
  if (bytes.length === 1) {
    if (bytes[0] === 3) return "exit"; // Ctrl+C
    if (bytes[0] === 13) return "enter";
    if (bytes[0] === 127) return "backspace";
    if (bytes[0] === 27) return "escape";
    return chunk.toString();
  }

  // Escape sequences (arrow keys, etc.)
  if (bytes[0] === 27 && bytes[1] === 91) {
    switch (bytes[2]) {
      case 65:
        return "up";
      case 66:
        return "down";
      case 67:
        return "right";
      case 68:
        return "left";
      case 72:
        return "home";
      case 70:
        return "end";
    }

    // Page up/down and others
    if (bytes[2] === 53 && bytes[3] === 126) return "pageup";
    if (bytes[2] === 54 && bytes[3] === 126) return "pagedown";
  }

  return chunk.toString();
}

export async function onKey(cb: (key: string) => Promise<void>) {
  for await (const chunk of process.stdin) {
    await cb(parseKey(chunk));
  }
}
