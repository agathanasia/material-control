import { useState } from "react";
import { filePaths, projectFiles, saveBlob } from "./project";

const notes: Record<string, string> = {
  ".github/workflows/build.yml": "Облачная сборка .exe",
  "main.py": "Точка входа, UAC",
  "mc/display_manager.py": "Мониторы через user32.dll",
  "mc/network_manager.py": "Адаптеры, VPN, прокси",
  "mc/config.py": "JSON: ID, имена, профили",
  "mc/logger.py": "Лог в файл",
  "mc/winutil.py": "Права, PowerShell",
  "mc/ui/main_window.py": "Окно, навигация, статус",
  "mc/ui/monitor_page.py": "Вкладка «Монитор»",
  "mc/ui/network_page.py": "Вкладка «Сеть»",
  "mc/ui/theme.py": "Тема MD3",
  "mc/ui/widgets.py": "Switch, карточки",
  "app.manifest": "UAC и DPI",
  "MaterialControl.spec": "Настройки PyInstaller",
};

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    return ok;
  }
}

export default function CodeBrowser() {
  const [active, setActive] = useState(".github/workflows/build.yml");
  const [status, setStatus] = useState<{ path: string; text: string } | null>(null);
  const content = projectFiles[active];
  const lines = content ? content.replace(/\n$/, "").split("\n") : [];

  const copy = async (text: string, done: string) => {
    const ok = await copyText(text);
    setStatus({ path: active, text: ok ? done : "Не удалось скопировать" });
    setTimeout(() => setStatus(null), 2000);
  };

  const action = "rounded-full px-4 py-2 text-sm font-bold transition-all hover:rounded-xl active:scale-95";

  return (
    <div className="grid gap-3 lg:grid-cols-[290px_minmax(0,1fr)]">
      <nav aria-label="Файлы проекта" className="max-h-56 overflow-auto rounded-[28px] bg-[#f3edf7] p-2 lg:max-h-[640px]">
        {filePaths.map((path) => (
          <button
            key={path}
            onClick={() => setActive(path)}
            aria-current={path === active}
            className={`block w-full rounded-2xl px-4 py-2 text-left transition-colors ${
              path === active ? "bg-[#6442d6] text-white" : "hover:bg-[#e8def8]"
            }`}
          >
            <span className="block break-all font-mono text-[13px]">{path}</span>
            {notes[path] && <span className="block text-xs opacity-75">{notes[path]}</span>}
          </button>
        ))}
      </nav>

      <div className="flex min-w-0 flex-col overflow-hidden rounded-[28px] bg-[#1d1b20] text-[#e6e0e9]">
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 p-3">
          <span className="mr-auto break-all px-2 font-mono text-sm">{active}</span>
          <span role="status" className="text-sm text-[#cfbcff]">{status?.path === active ? status.text : ""}</span>
          <button className={`${action} bg-white/10`} onClick={() => copy(active, "Путь скопирован")}>
            Копировать путь
          </button>
          <button className={`${action} bg-white/10`} onClick={() => saveBlob(content, active.split("/").pop()!, "text/plain")}>
            Скачать
          </button>
          <button className={`${action} bg-[#cfbcff] text-[#371e73]`} onClick={() => copy(content, "Код скопирован")}>
            Копировать код
          </button>
        </div>
        <div key={active} className="h-[560px] overflow-auto">
          {content ? (
            <div className="flex w-max min-w-full py-3 font-mono text-[12.5px] leading-5">
              <pre aria-hidden className="sticky left-0 select-none bg-[#1d1b20] px-3 text-right text-white/30">
                {lines.map((_, i) => i + 1).join("\n")}
              </pre>
              <pre className="pr-6">{lines.join("\n")}</pre>
            </div>
          ) : (
            <p className="p-5 text-sm text-white/60">Пустой файл. Он нужен, чтобы Python считал папку пакетом.</p>
          )}
        </div>
      </div>
    </div>
  );
}
