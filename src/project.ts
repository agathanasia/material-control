import { strToU8, zipSync } from "fflate";
import workflow from "../windows-app/.github/workflows/build.yml?raw";
import gitignore from "../windows-app/.gitignore?raw";

const modules = import.meta.glob<string>(
  ["../windows-app/**/*.{py,txt,md,spec,manifest}", "!**/__pycache__/**"],
  { query: "?raw", import: "default", eager: true },
);

const files: Record<string, string> = {
  ".github/workflows/build.yml": workflow,
  ".gitignore": gitignore,
};
for (const [path, content] of Object.entries(modules)) {
  files[path.replace("../windows-app/", "")] = content;
}

const order = [".github", "main.py", "mc/", "tests", "tools"];
const rank = (p: string) => {
  const i = order.findIndex((o) => p.startsWith(o));
  return i === -1 ? order.length : i;
};

export const projectFiles = files;
export const filePaths = Object.keys(files).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));

export function saveBlob(data: BlobPart, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function downloadZip() {
  const tree = Object.fromEntries(
    Object.entries(files).map(([path, content]) => [`MaterialControl/${path}`, strToU8(content)]),
  );
  saveBlob(zipSync(tree) as Uint8Array<ArrayBuffer>, "MaterialControl.zip", "application/zip");
}
