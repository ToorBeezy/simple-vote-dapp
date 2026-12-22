import { SwitchTheme } from "~~/components/SwitchTheme";

/**
 * Site footer
 */
export const Footer = () => {
  return (
    <footer className="w-full border-t border-base-300 py-5 px-4">
      <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 text-sm md:flex-row">
        <div className="text-center md:text-left">
          <p className="m-0 text-base-content/70">VoteChain — учебный DApp для голосования «За / Против»</p>
          <p className="m-0 text-base-content/50">Смарт-контракт SimpleVote · Scaffold-ETH 2</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-base-content/60">Тема</span>
          <SwitchTheme />
        </div>
      </div>
    </footer>
  );
};
