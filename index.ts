import { init, clear, onKey } from "./term";

init();

await onKey(async (key) => {
  console.log(key);
  console.log(key === " ");
  if (key === "c") await clear();
  if (key === "q") process.exit(0);
});
