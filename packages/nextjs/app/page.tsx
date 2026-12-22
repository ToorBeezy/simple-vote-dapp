"use client";

/**
 * Главная страница — только чтение данных.
 * Результаты берутся из смарт-контракта SimpleVote через view-функцию getResults().
 * Отправка транзакций здесь не выполняется — для этого есть страница /vote.
 */

import Link from "next/link";
import { Address } from "@scaffold-ui/components";
import { ArrowRightIcon, CheckCircleIcon, XCircleIcon } from "@heroicons/react/24/outline";
import { useAccount } from "wagmi";
import { useScaffoldReadContract, useTargetNetwork } from "~~/hooks/scaffold-eth";

// Короткая инструкция для пользователя: она не участвует в логике голосования.
const steps = [
  {
    title: "1. Подключите кошелёк",
    text: "MetaMask — через кнопку подключения в правом верхнем углу.",
  },
  {
    title: "2. Сделайте выбор",
    text: "На странице голосования нажмите «За» или «Против» и подтвердите транзакцию.",
  },
  {
    title: "3. Проверьте результат",
    text: "Счётчики обновятся после подтверждения транзакции. Повторный голос невозможен.",
  },
];

const Home = () => {
  // Адрес нужен только для отображения; чтение результатов доступно и без кошелька.
  const { address: connectedAddress } = useAccount();
  const { targetNetwork } = useTargetNetwork();

  // Хук автоматически перечитывает getResults() при появлении новых блоков.
  const { data: results, isLoading, error } = useScaffoldReadContract({
    contractName: "SimpleVote",
    functionName: "getResults",
  });

  // getResults() возвращает кортеж (yes, no); до загрузки показываем нули.
  const yesVotes = results?.[0] ?? 0n;
  const noVotes = results?.[1] ?? 0n;
  const totalVotes = yesVotes + noVotes;

  // Проценты нужны только для полосы прогресса и подписи под карточкой.
  const yesPercent = totalVotes === 0n ? 0 : Number((yesVotes * 100n) / totalVotes);
  const noPercent = totalVotes === 0n ? 0 : 100 - yesPercent;

  return (
    <div className="flex flex-col items-center px-4 py-10 md:py-16">
      <section className="max-w-4xl text-center">
        <span className="badge badge-primary badge-lg">Учебный DApp · Solidity + Scaffold-ETH 2</span>
        <h1 className="mt-5 text-3xl font-bold md:text-5xl">
          Прозрачное голосование <span className="whitespace-nowrap">«За / Против»</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-base-content/70">
          Один кошелёк — один голос. Результаты хранятся в смарт-контракте и доступны всем без посредников.
        </p>
        <div className="mt-8 flex justify-center">
          <Link href="/vote" className="btn btn-primary btn-lg">
            Проголосовать
            <ArrowRightIcon className="h-5 w-5" />
          </Link>
        </div>
      </section>

      <section className="mt-12 w-full max-w-4xl">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold">Результаты голосования</h2>
          <span className="badge badge-outline">Сеть: {targetNetwork.name}</span>
        </div>

        {error ? (
          <div className="alert alert-error">
            <span>Не удалось прочитать данные контракта. Проверьте, что локальная цепочка запущена.</span>
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="card border border-success/30 bg-base-100 shadow-lg">
                <div className="card-body">
                  <div className="flex items-center justify-between">
                    <h3 className="card-title text-success">За</h3>
                    <CheckCircleIcon className="h-8 w-8 text-success" />
                  </div>
                  <p className="text-5xl font-bold">{isLoading ? "…" : yesVotes.toString()}</p>
                  <progress className="progress progress-success w-full" value={yesPercent} max="100" />
                  <p className="text-sm text-base-content/60">
                    {isLoading ? "Загрузка..." : `${yesPercent}% голосов`}
                  </p>
                </div>
              </div>
              <div className="card border border-error/30 bg-base-100 shadow-lg">
                <div className="card-body">
                  <div className="flex items-center justify-between">
                    <h3 className="card-title text-error">Против</h3>
                    <XCircleIcon className="h-8 w-8 text-error" />
                  </div>
                  <p className="text-5xl font-bold">{isLoading ? "…" : noVotes.toString()}</p>
                  <progress className="progress progress-error w-full" value={noPercent} max="100" />
                  <p className="text-sm text-base-content/60">
                    {isLoading ? "Загрузка..." : `${noPercent}% голосов`}
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-4 flex flex-col gap-2 rounded-box bg-base-200 p-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="font-semibold">Всего голосов: {isLoading ? "…" : totalVotes.toString()}</p>
              <p className="text-sm text-base-content/70">
                Данные читаются напрямую из смарт-контракта SimpleVote
              </p>
            </div>
          </>
        )}

        <div className="mt-6 flex items-center gap-2 text-sm">
          <span className="text-base-content/60">Ваш кошелёк:</span>
          {connectedAddress ? (
            <Address address={connectedAddress} chain={targetNetwork} />
          ) : (
            <span className="badge badge-outline">не подключён</span>
          )}
        </div>
      </section>

      <section className="mt-12 grid w-full max-w-4xl gap-4 md:grid-cols-3">
        {steps.map(step => (
          <div key={step.title} className="card bg-base-100 shadow">
            <div className="card-body">
              <h3 className="font-semibold">{step.title}</h3>
              <p className="text-sm text-base-content/70">{step.text}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
};

export default Home;
