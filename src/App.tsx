import { useState, type ReactNode } from "react";
import CodeBrowser from "./CodeBrowser";
import { downloadZip, filePaths } from "./project";
import monitorLight from "./assets/monitor-light.png";
import monitorDark from "./assets/monitor-dark.png";
import networkLight from "./assets/network-light.png";
import networkDark from "./assets/network-dark.png";

const shots = {
  monitor: { light: monitorLight, dark: monitorDark, label: "Монитор" },
  network: { light: networkLight, dark: networkDark, label: "Сеть" },
};

const C = ({ children }: { children: ReactNode }) => (
  <code className="rounded-md bg-[#e8def8] px-1.5 py-0.5 font-mono text-[0.88em] break-words text-[#22005d]">{children}</code>
);

const steps: { title: string; items: ReactNode[] }[] = [
  {
    title: "Создайте репозиторий",
    items: [
      <>Войдите на <a className="font-semibold text-[#6442d6] underline" href="https://github.com/new" target="_blank" rel="noreferrer">github.com/new</a>.</>,
      <>Имя <C>material-control</C>, тип Public (сборки бесплатны) или Private (есть лимит минут).</>,
      <>Отметьте <b>Add a README file</b> и нажмите <b>Create repository</b>.</>,
    ],
  },
  {
    title: "Загрузите файлы",
    items: [
      <>Скачайте и распакуйте ZIP.</>,
      <>В репозитории: <b>Add file → Upload files</b>.</>,
      <>Перетащите в окно <b>содержимое</b> папки <C>MaterialControl</C> (не саму папку) и нажмите <b>Commit changes</b>.</>,
      <>Проверьте наличие <C>.github/workflows/build.yml</C>. Если его нет: <b>Add file → Create new file</b>, введите этот путь как имя и вставьте код.</>,
    ],
  },
  {
    title: "Запустите сборку",
    items: [
      <>Откройте вкладку <b>Actions</b> и разрешите workflows, если GitHub спросит.</>,
      <><b>Build EXE → Run workflow → Run workflow</b>.</>,
      <>Дождитесь зелёной галочки. При красной откройте job <C>build</C> и прочитайте лог упавшего шага.</>,
    ],
  },
  {
    title: "Скачайте .exe",
    items: [
      <>Откройте успешный запуск и найдите внизу <b>Artifacts</b>.</>,
      <>Скачайте <C>MaterialControl-windows</C>: внутри <C>MaterialControl.exe</C> и <C>SHA256.txt</C>.</>,
    ],
  },
  {
    title: "Проверьте на Windows 10",
    items: [
      <>Сверьте хеш: <C>certutil -hashfile MaterialControl.exe SHA256</C>.</>,
      <>В окне SmartScreen нажмите <b>Подробнее → Выполнить в любом случае</b>, затем подтвердите UAC.</>,
      <>Вкладка «Монитор»: <b>Автоопределить / Сохранить текущие ID экранов</b>.</>,
      <>Переключите режим и ничего не нажимайте: через 15 с должен вернуться прежний.</>,
      <>Если экран остался чёрным: <C>Win+P</C> → «Расширить», затем <C>Win+Ctrl+Shift+B</C> или перезагрузка.</>,
    ],
  },
];

const pitfalls = [
  ["100 Гц и 768p", "Не каждый монитор и кабель это умеет: VGA и старый HDMI часто дают только 60 Гц. Программа проверяет список режимов и предлагает ближайший только с вашего согласия."],
  ["Порядок мониторов", "Номера DISPLAY1/2 могут меняться, поэтому сохраняется аппаратный путь. Переставили кабель в другой порт — нажмите «Автоопределить» ещё раз."],
  ["DPI-скейлинг", "Приложение объявляет PerMonitorV2. На 1366×768 с масштабом 125 % окно сжимается и появляется прокрутка."],
  ["Антивирус", "Неподписанный one-file PyInstaller иногда помечают ошибочно. Отправьте файл в Microsoft как ложное срабатывание или добавьте исключение для своей сборки. Антивирус не отключайте."],
  ["VPN сторонних клиентов", "WireGuard, Amnezia и OpenVPN определяются эвристически. Можно отключить их адаптер, но управлять самим туннелем программа не умеет."],
  ["Учётная запись UAC", "Если пароль вводит другой администратор, прокси пишется вошедшему пользователю, а настройки программы и личные VPN берутся из профиля администратора."],
];

const pill = "rounded-full px-7 py-3.5 font-bold transition-all duration-200 hover:rounded-2xl active:scale-95";

export default function App() {
  const [tab, setTab] = useState<keyof typeof shots>("monitor");
  const [dark, setDark] = useState(false);
  const shot = shots[tab][dark ? "dark" : "light"];

  return (
    <div className="min-h-screen bg-[#fef7ff] text-[#1d1b20]">
      <main className="mx-auto max-w-6xl space-y-16 px-4 py-6 sm:px-8">
        <header className="rounded-[40px] bg-[#e9ddff] p-7 text-[#22005d] sm:p-12">
          <p className="font-bold">Windows 10 · Python 3.12 + PySide6 + PyInstaller</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight break-words sm:text-7xl">MaterialControl</h1>
          <p className="mt-4 max-w-2xl text-lg">
            Переключатель мониторов 2 × 1080p 100 Гц ↔ 1 × 768p 60 Гц, управление адаптерами, VPN и прокси.
            Интерфейс в духе Material 3 Expressive. Готовый .exe собирается в GitHub Actions.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button onClick={downloadZip} className={`${pill} bg-[#6442d6] text-white`}>
              Скачать проект ZIP · файлов: {filePaths.length}
            </button>
            <a href="#guide" className={`${pill} bg-white/70`}>Как получить .exe</a>
            <a href="#code" className={`${pill} bg-white/70`}>Смотреть код</a>
          </div>
        </header>

        <section aria-labelledby="preview">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="preview" className="mr-auto text-3xl font-black">Интерфейс</h2>
            {(Object.keys(shots) as (keyof typeof shots)[]).map((key) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                aria-pressed={tab === key}
                className={`rounded-full px-5 py-2 font-bold ${tab === key ? "bg-[#6442d6] text-white" : "bg-[#e8def8]"}`}
              >
                {shots[key].label}
              </button>
            ))}
            <button onClick={() => setDark(!dark)} className="rounded-full border border-[#cac4d0] px-5 py-2 font-bold">
              {dark ? "Светлая тема" : "Тёмная тема"}
            </button>
          </div>
          <div className="mt-5 overflow-hidden rounded-[28px] border border-[#cac4d0] shadow-2xl shadow-[#6442d6]/15">
            <img src={shot} alt={`Окно приложения, вкладка «${shots[tab].label}»`} className="block w-full" />
          </div>
          <p className="mt-3 text-sm text-[#49454f]">
            Отрисовка настоящего Qt-кода на тестовых данных в Linux. В Windows будет шрифт Segoe UI и системный заголовок окна.
          </p>
        </section>

        <section className="rounded-[32px] bg-[#ffd8e4] p-7 text-[#31111d]">
          <h2 className="text-2xl font-black">Что проверено, а что нет</h2>
          <p className="mt-2 max-w-3xl">
            Проверены логика (юнит-тесты), отрисовка окна, синтаксис PowerShell и пробная сборка PyInstaller в Linux.
            Переключение реальных мониторов, адаптеров и прокси на Windows здесь запустить было нельзя. Первый запуск
            делайте с включённым автооткатом, а ошибки смотрите на вкладке «Журнал».
          </p>
        </section>

        <section id="guide" className="scroll-mt-6">
          <h2 className="text-3xl font-black">От кода до .exe — только в браузере</h2>
          <ol className="mt-6 space-y-3">
            {steps.map((step, index) => (
              <li key={step.title} className="flex flex-col gap-4 rounded-[28px] bg-[#f3edf7] p-6 sm:flex-row">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#6442d6] text-xl font-black text-white">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <h3 className="text-xl font-extrabold">{step.title}</h3>
                  <ul className="mt-2 list-disc space-y-1.5 pl-5">
                    {step.items.map((item, i) => <li key={i}>{item}</li>)}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="code" className="scroll-mt-6">
          <h2 className="mb-6 text-3xl font-black">Весь код проекта</h2>
          <CodeBrowser />
        </section>

        <section className="pb-10">
          <h2 className="text-3xl font-black">Подводные камни</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pitfalls.map(([title, text]) => (
              <article key={title} className="rounded-[28px] bg-[#f3edf7] p-6">
                <h3 className="text-lg font-extrabold">{title}</h3>
                <p className="mt-2 text-[#49454f]">{text}</p>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
