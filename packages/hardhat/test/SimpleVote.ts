import { expect } from "chai";
import { network } from "hardhat";
import type { Abi_SimpleVote } from "../generated/abis/SimpleVote.js";
import { loadAndExecuteDeploymentsFromFiles } from "../rocketh/environment.js";

// Создаём тестовое окружение Hardhat: провайдер, хелперы и ethers.
const { provider, networkHelpers, ethers } = await network.create();

/**
 * Фикстура разворачивает контракт перед каждым тестом.
 * loadFixture сохраняет снимок состояния сети, поэтому тесты не влияют друг на друга.
 */
async function deployFixture() {
  const env = await loadAndExecuteDeploymentsFromFiles({ provider });
  const { address, abi } = env.get<Abi_SimpleVote>("SimpleVote");
  const simpleVote = await ethers.getContractAt(abi, address);
  return { env, simpleVote };
}

describe("SimpleVote", function () {
  // Требование 4.2.1: тест для write-функции.
  it("records a vote and updates the results", async function () {
    const { simpleVote } = await networkHelpers.loadFixture(deployFixture);
    const [voter] = await ethers.getSigners();

    // Голосуем «За» и проверяем, что счётчики изменились ожидаемым образом.
    await simpleVote.connect(voter).vote(true);

    const [yes, no] = await simpleVote.getResults();
    expect(yes).to.equal(1n);
    expect(no).to.equal(0n);
  });

  // Требование 4.2.2: тест проверки события.
  it("emits Voted with the voter address and choice", async function () {
    const { simpleVote } = await networkHelpers.loadFixture(deployFixture);
    const [voter] = await ethers.getSigners();

    // Проверяем, что событие Voted содержит адрес голосующего и значение false.
    await expect(simpleVote.connect(voter).vote(false))
      .to.emit(simpleVote, "Voted")
      .withArgs(voter.address, false);
  });

  // Требование 4.2.3: тест ошибочного сценария require.
  it("rejects a second vote from the same address", async function () {
    const { simpleVote } = await networkHelpers.loadFixture(deployFixture);
    const [voter] = await ethers.getSigners();

    // Первый голос разрешён...
    await simpleVote.connect(voter).vote(true);

    // ...а второй с того же адреса должен откатиться с причиной "Already voted".
    await expect(simpleVote.connect(voter).vote(false)).to.be.revertedWith("Already voted");
  });
});
