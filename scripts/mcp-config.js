// Registra o Qualentis no mcp.json do editor, sem gravar credenciais.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import os from "node:os";

export const SERVER_NAME = "Qualentis";
// Nome usado antes da troca. Serve só para migrar registros já existentes.
export const LEGACY_SERVER_NAME = "QA-Assistent";

// Passa a entrada do nome antigo para o atual. Se as duas existirem, vale a atual.
export function migrateLegacyServer(config, field) {
  const servers = config[field];
  if (!servers?.[LEGACY_SERVER_NAME]) return { config, migrated: false };
  const { [LEGACY_SERVER_NAME]: legacy, ...rest } = servers;
  return {
    migrated: true,
    config: {
      ...config,
      [field]: { ...rest, [SERVER_NAME]: rest[SERVER_NAME] ?? legacy },
    },
  };
}

export function cursorUserConfigPath(home = os.homedir()) {
  return path.join(home, ".cursor", "mcp.json");
}

export function vscodeUserConfigPath({
  platform = process.platform,
  env = process.env,
  home = os.homedir(),
} = {}) {
  if (platform === "win32") {
    const appData = env.APPDATA || path.join(home, "AppData", "Roaming");
    return path.join(appData, "Code", "User", "mcp.json");
  }
  if (platform === "darwin") {
    return path.join(
      home,
      "Library",
      "Application Support",
      "Code",
      "User",
      "mcp.json",
    );
  }
  const configHome = env.XDG_CONFIG_HOME || path.join(home, ".config");
  return path.join(configHome, "Code", "User", "mcp.json");
}

export function serverDefinition(editor, command, serverPath) {
  const entry = { command, args: [serverPath] };
  if (editor === "vscode") return { type: "stdio", ...entry };
  return entry;
}

// Acrescenta o servidor se a chave ainda não existir. Não altera caminhos antigos.
export function addServer(config, field, entry, name = SERVER_NAME) {
  if (config[field]?.[name]) return { config, created: false };
  return {
    created: true,
    config: {
      ...config,
      [field]: { ...config[field], [name]: entry },
    },
  };
}

// Grava o servidor e substitui só essa entrada. Os outros servidores permanecem.
export function upsertServer(config, field, entry, name = SERVER_NAME) {
  return {
    created: !config[field]?.[name],
    config: {
      ...config,
      [field]: { ...config[field], [name]: entry },
    },
  };
}

// Remove só o Qualentis. Os outros servidores do arquivo permanecem.
export function removeServer(config, field, name = SERVER_NAME) {
  if (!config[field]?.[name]) return { config, removed: false };
  const servers = { ...config[field] };
  delete servers[name];
  return { removed: true, config: { ...config, [field]: servers } };
}

export async function readJson(file) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return {};
    throw error;
  }
}

export async function writeServer(
  file,
  field,
  entry,
  name = SERVER_NAME,
  { replace = false } = {},
) {
  await mkdir(path.dirname(file), { recursive: true });
  const { config: current, migrated } = migrateLegacyServer(
    await readJson(file),
    field,
  );
  const result = (replace ? upsertServer : addServer)(current, field, entry, name);
  if (result.created || replace || migrated) {
    await writeFile(file, JSON.stringify(result.config, null, 2) + "\n");
  }
  return result;
}

export async function deleteServer(file, field, name = SERVER_NAME) {
  let current;
  try {
    current = JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return { removed: false };
    throw error;
  }
  const result = removeServer(migrateLegacyServer(current, field).config, field, name);
  if (result.removed) {
    await writeFile(file, JSON.stringify(result.config, null, 2) + "\n");
  }
  return result;
}
