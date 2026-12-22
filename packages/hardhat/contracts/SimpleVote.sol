// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title SimpleVote
/// @notice Прозрачное голосование «За / Против»: один адрес может проголосовать только один раз.
/// @dev Контракт намеренно минимален: один счётчик «За», один счётчик «Против»,
///      mapping проголосовавших адресов, одна функция записи и одна функция чтения.
contract SimpleVote {
    // Счётчики закрыты: снаружи результаты доступны только через getResults().
    // Это не даёт компилятору создать дополнительные public-геттеры.
    uint256 private yesVotes;
    uint256 private noVotes;

    // hasVoted[адрес] == true означает, что этот адрес уже использовал свой голос.
    mapping(address => bool) private hasVoted;

    /// @notice Событие фиксирует автора голоса и выбранный вариант.
    /// @param voter адрес, который проголосовал; indexed позволяет фильтровать логи по адресу.
    /// @param support true — голос «За», false — голос «Против».
    event Voted(address indexed voter, bool support);

    /// @notice Отдаёт голос «За» (support = true) или «Против» (support = false).
    /// @dev Один msg.sender может вызвать функцию только один раз.
    /// @param support true — голосовать «За», false — голосовать «Против».
    function vote(bool support) external {
        // Проверка доступа: если адрес уже голосовал, транзакция откатится
        // с причиной "Already voted". Это и есть защита от повторного голоса.
        require(!hasVoted[msg.sender], "Already voted");

        // Сначала фиксируем факт голосования, чтобы повторный вызов из того же адреса
        // не смог снова изменить счётчики.
        hasVoted[msg.sender] = true;

        // Увеличиваем ровно один из двух счётчиков в зависимости от выбора.
        if (support) {
            yesVotes += 1;
        } else {
            noVotes += 1;
        }

        // Сообщаем внешним наблюдателям, кто и как проголосовал.
        emit Voted(msg.sender, support);
    }

    /// @notice Возвращает текущие результаты голосования.
    /// @return yes количество голосов «За».
    /// @return no количество голосов «Против».
    function getResults() external view returns (uint256 yes, uint256 no) {
        return (yesVotes, noVotes);
    }
}
