import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

function withExtension(filePath) {
  if (existsSync(filePath) && !filePath.endsWith(path.sep)) {
    return filePath;
  }
  for (const ext of [".ts", ".tsx", ".js", ".mjs"]) {
    if (existsSync(filePath + ext)) return filePath + ext;
  }
  for (const ext of [".ts", ".tsx", ".js"]) {
    const index = path.join(filePath, `index${ext}`);
    if (existsSync(index)) return index;
  }
  return filePath;
}

export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const target = withExtension(path.join(process.cwd(), "src", specifier.slice(2)));
    return nextResolve(pathToFileURL(target).href, context);
  }
  if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
    const parent = fileURLToPath(context.parentURL);
    const target = withExtension(path.resolve(path.dirname(parent), specifier));
    return nextResolve(pathToFileURL(target).href, context);
  }
  return nextResolve(specifier, context);
}
