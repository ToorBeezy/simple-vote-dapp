"use client";

/**
 * Страница записи в блокчейн.
 * Здесь пользователь вызывает write-функцию vote(bool), подтверждает транзакцию
 * в MetaMask и видит её статус: загрузка, успех или ошибка.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAccount } from "wagmi";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  InformationCircleIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";
import { useScaffoldReadContract, useScaffoldWriteContract, useTargetNetwork } from "~~/hooks/scaffold-eth";
import { getParsedError } from "~~/utils/scaffold-eth";

// Возможные состояния отправки транзакции в интерфейсе.
type TxStatus = "idle" | "loading" | "success" | "error";

const Vote = () => {
  // address нужен для сброса статуса при смене аккаунта, chain — для проверки сети.
  const { address, isConnected, chain } = useAccount();
  const { targetNetwork } = useTargetNetwork();

  const [status, setStatus] = useState<TxStatus>("idle");
  const [message, setMessage] = useState("");
  const [lastChoice, setLastChoice] = useState<boolean | null>(null);

  // Чтение результатов для боковой панели; refetch() вызывается после успешной транзакции.
  const { data: results, refetch } = useScaffoldReadContract({
    contractName: "SimpleVote",
    functionName: "getResults",
  });

  // writeContractAsync — обёртка Scaffold-ETH 2 над отправкой транзакции через кошелёк.
  const { writeContractAsync } = useScaffoldWriteContract({
    contractName: "SimpleVote",
  });

  const yesVotes = results?.[0] ?? 0n;
  const noVotes = results?.[1] ?? 0n;
  const totalVotes = yesVotes + noVotes;
  const yesPercent = totalVotes === 0n ? 0 : Number((yesVotes * 100n) / totalVotes);
  const noPercent = totalVotes === 0n ? 0 : 100 - yesPercent;

  const wrongNetwork = isConnected && chain?.id !== targetNetwork.id;
  const isBusy = status === "loading";

  // Кнопки голосования активны только при подключённом кошельке в нужной сети.
  const canVote = isConnected && !wrongNetwork && !isBusy;

  // При смене аккаунта старый результат предыдущего пользователя больше не актуален.
  useEffect(() => {
    setStatus("idle");
    setMessage("");
    setLastChoice(null);
  }, [address]);

  /**
   * Вызывает vote(support) и ведёт статус транзакции.
   * @param support true — «За», false — «Против».
   */
  const handleVote = async (support: boolean) => {
    if (!canVote) return;

    setLastChoice(support);
    setStatus("loading");
    setMessage("Подтвердите транзакцию в MetaMask. Ожидаем подтверждение блока...");

    try {
      // writeContractAsync отправляет транзакцию, ждёт подтверждения блока
      // и возвращает результат только после успешного завершения.
      await writeContractAsync({
        functionName: "vote",
        args: [support],
      });

      setStatus("success");
      setMessage(`Голос «${support ? "За" : "Против"}» принят и записан в блокчейн.`);

      // После успеха перечитываем результаты, чтобы счётчики обновились сразу.
      await refetch();
    } catch (error) {
      // В ошибку могут попасть отказ MetaMask, неправильная сеть или revert require.
      const parsedError = getParsedError(error);
      setStatus("error");
      setMessage(
        parsedError.includes("Already voted")
          ? "Вы уже голосовали с этого адреса. Смарт-контракт отклонил повторную попытку (require «Already voted»)."
          : parsedError,
      );
    }
  };

  const statusTitle = {
    idle: "Ожидание действия",
    loading: "Загрузка — транзакция выполняется",
    success: "Успех — транзакция подтверждена",
    error: "Ошибка — транзакция не выполнена",
  }[status];

  const statusClass = {
    idle: "alert alert-info",
    loading: "alert alert-info",
    success: "alert alert-success",
    error: "alert alert-error",
  }[status];

  const StatusIcon = {
    idle: InformationCircleIcon,
    loading: InformationCircleIcon,
    success: CheckCircleIcon,
    error: ExclamationCircleIcon,
  }[status];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-6">
        <Link href="/" className="link link-hover inline-flex items-center gap-2 text-sm">
          <ArrowLeftIcon className="h-4 w-4" />
          Вернуться к результатам
        </Link>
      </div>

      <div className="mb-8">
        <span className="badge badge-primary badge-lg">Шаг 2 · Запись в блокчейн</span>
        <h1 className="mt-4 text-4xl font-bold">Голосование</h1>
        <p className="mt-3 max-w-3xl text-base-content/70">
          Выберите вариант и подтвердите транзакцию в MetaMask. Смарт-контракт записывает только один голос
          с каждого адреса — повторная попытка будет отклонена.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section className="card border border-base-300 bg-base-100 shadow-lg">
          <div className="card-body">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h2 className="card-title">Ваш голос</h2>
              <span className="badge badge-outline">Сеть: {targetNetwork.name}</span>
            </div>

            {!isConnected && (
              <div className="alert alert-warning">
                <InformationCircleIcon className="h-5 w-5" />
                <span>Подключите MetaMask кнопкой в правом верхнем углу, чтобы отправить голос.</span>
              </div>
            )}

            {wrongNetwork && (
              <div className="alert alert-warning">
                <ExclamationCircleIcon className="h-5 w-5" />
                <span>Кошелёк подключён не к той сети. Переключитесь на {targetNetwork.name}.</span>
              </div>
            )}

            <p className="text-sm text-base-content/70">
              Голосование «За / Против». Транзакция вызовет функцию <code>vote(bool support)</code>.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                className="btn btn-success btn-lg h-auto flex-col gap-1 py-4"
                onClick={() => handleVote(true)}
                disabled={!canVote}
              >
                <CheckCircleIcon className="h-7 w-7" />
                <span>Голосовать «За»</span>
                <span className="text-xs font-normal opacity-80">vote(true)</span>
              </button>
              <button
                type="button"
                className="btn btn-error btn-lg h-auto flex-col gap-1 py-4"
                onClick={() => handleVote(false)}
                disabled={!canVote}
              >
                <XCircleIcon className="h-7 w-7" />
                <span>Голосовать «Против»</span>
                <span className="text-xs font-normal opacity-80">vote(false)</span>
              </button>
            </div>

            <div className={`mt-6 ${statusClass}`} role="status" aria-live="polite">
              <StatusIcon className={`h-6 w-6 ${isBusy ? "animate-pulse" : ""}`} />
              <div>
                <p className="font-semibold">Статус: {statusTitle}</p>
                <p className="text-sm">
                  {message || "Нажмите одну из кнопок — интерфейс покажет загрузку, успех или ошибку."}
                </p>
              </div>
            </div>

            {lastChoice !== null && (
              <p className="mt-3 text-sm text-base-content/60">
                Последний выбранный вариант: <span className="font-semibold">{lastChoice ? "За" : "Против"}</span>
              </p>
            )}
          </div>
        </section>

        <aside className="card border border-base-300 bg-base-100 shadow-lg">
          <div className="card-body">
            <h2 className="card-title">Текущие результаты</h2>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-success">За</span>
              <span className="text-3xl font-bold">{yesVotes.toString()}</span>
            </div>
            <progress className="progress progress-success w-full" value={yesPercent} max="100" />
            <div className="flex items-baseline justify-between">
              <span className="text-error">Против</span>
              <span className="text-3xl font-bold">{noVotes.toString()}</span>
            </div>
            <progress className="progress progress-error w-full" value={noPercent} max="100" />
            <div className="divider my-1" />
            <p className="text-sm text-base-content/70">Всего голосов: {totalVotes.toString()}</p>
            <p className="text-xs text-base-content/50">
              Счётчики обновляются после подтверждения транзакции.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Vote;
