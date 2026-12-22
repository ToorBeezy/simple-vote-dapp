import { deployScript, artifacts } from "../rocketh/deploy.js";

/**
 * Разворачивает контракт SimpleVote в выбранной сети.
 *
 * Скрипт запускается командой `yarn deploy`. После успешного деплоя
 * адрес и ABI автоматически записываются в packages/nextjs/contracts/deployedContracts.ts,
 * поэтому фронтенд сразу знает, с каким контрактом работать.
 *
 * @param env Rocketh-окружение с аккаунтами и функциями деплоя.
 */
export default deployScript(
  async env => {
    // На локальной сети Hardhat deployer — один из встроенных тестовых аккаунтов.
    const { deployer } = env.namedAccounts;

    // env.deploy создаёт контракт и подписывает транзакцию от имени deployer.
    // Аргументов конструктора у SimpleVote нет.
    const simpleVote = await env.deploy("SimpleVote", {
      account: deployer,
      artifact: artifacts.SimpleVote,
    });

    // Адрес полезно увидеть в консоли: его можно проверить в MetaMask и в обозревателе.
    console.log("🗳️  SimpleVote deployed at:", simpleVote.address);
  },
  {
    // Тег позволяет запускать только этот скрипт: `yarn deploy --tags SimpleVote`.
    tags: ["SimpleVote"],
  },
);
