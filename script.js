// Элементы интерфейса
const weaponSelection = document.getElementById('weaponSelection');
const gameInterface = document.getElementById('gameInterface');
const startButton = document.getElementById('startButton');
const gameArea = document.getElementById('gameArea');

// Элементы информации
const redWeaponDisplay = document.getElementById('redWeaponDisplay');
const blueWeaponDisplay = document.getElementById('blueWeaponDisplay');
const redHealthBar = document.getElementById('redHealthBar');
const blueHealthBar = document.getElementById('blueHealthBar');
const redHealthText = document.getElementById('redHealthText');
const blueHealthText = document.getElementById('blueHealthText');
const redCooldown = document.getElementById('redCooldown');
const blueCooldown = document.getElementById('blueCooldown');
const redTeslaInfo = document.getElementById('redTeslaInfo');
const blueTeslaInfo = document.getElementById('blueTeslaInfo');
const redBallsCount = document.getElementById('redBallsCount');
const blueBallsCount = document.getElementById('blueBallsCount');
const redTeslaMechanic = document.getElementById('redTeslaMechanic');
const blueTeslaMechanic = document.getElementById('blueTeslaMechanic');
const teslaHint = document.getElementById('teslaHint');

// Экран победы
const winScreen = document.getElementById('winScreen');
const winTitle = document.getElementById('winTitle');
const winMessage = document.getElementById('winMessage');
const restartButton = document.getElementById('restartButton');

// Выбор оружия
let redWeapon = null;
let blueWeapon = null;

// Элементы игроков
let redPlayer;
let bluePlayer;

// Параметры игры
const playerSize = 80;
const maxHealth = 15;
let redHealth = maxHealth;
let blueHealth = maxHealth;
let gameActive = false;

// Состояние нажатых клавиш
const keysPressed = {
    // Красный игрок
    'w': false,
    'a': false,
    's': false,
    'd': false,
    'f': false,
    
    // Синий игрок
    'ArrowUp': false,
    'ArrowLeft': false,
    'ArrowDown': false,
    'ArrowRight': false,
    ' ': false
};

// Перезарядка
let redCooldownTime = 0;
let blueCooldownTime = 0;

// Отдельная перезарядка для удара током Теслы
let redTeslaAttackCooldown = 0;
let blueTeslaAttackCooldown = 0;

// Активные снаряды и шарики Теслы
let activeProjectiles = [];
let activeTeslaBalls = []; // Шарики-проводники Теслы (все голубые)
let activeZaps = [];

// Параметры Теслы
const TESLA_MAX_RANGE = 350; // Максимальная дальность Теслы в пикселях
const TESLA_DAMAGE = 3; // Урон Теслы
const TESLA_BALL_COOLDOWN = 2.0; // Перезарядка для шариков Теслы (2 секунды)
const TESLA_ATTACK_COOLDOWN = 0.5; // Перезарядка для удара током
const SCORPION_COOLDOWN = 1.0; // Перезарядка Скорпиона
const SCORPION_DAMAGE = 5; // Урон Скорпиона

// Флаги для определения зажатия клавиш
let redAttackHolding = false;
let blueAttackHolding = false;

// Таймеры для определения короткого нажатия
let redAttackStartTime = 0;
let blueAttackStartTime = 0;
const PRESS_THRESHOLD = 200; // Порог в мс для определения зажатия

// Инициализация
document.addEventListener('DOMContentLoaded', () => {
    // Выбор оружия
    document.querySelectorAll('.weapon-option').forEach(option => {
        option.addEventListener('click', () => {
            const player = option.getAttribute('data-player');
            const weapon = option.getAttribute('data-weapon');
            
            // Убираем выделение со всех оружий этого игрока
            document.querySelectorAll(`.weapon-option[data-player="${player}"]`).forEach(opt => {
                opt.classList.remove('selected');
            });
            
            // Выделяем выбранное оружие
            option.classList.add('selected');
            
            // Сохраняем выбор
            if (player === 'red') {
                redWeapon = weapon;
                document.getElementById('redSelected').textContent = 
                    weapon === 'scorpion' ? 'СКОРПИОН' : 'ТЕСЛА';
            } else {
                blueWeapon = weapon;
                document.getElementById('blueSelected').textContent = 
                    weapon === 'scorpion' ? 'СКОРПИОН' : 'ТЕСЛА';
            }
            
            // Активируем кнопку старта, если оба выбрали оружие
            if (redWeapon && blueWeapon) {
                startButton.disabled = false;
                startButton.innerHTML = 'НАЧАТЬ БИТВУ!';
            }
        });
    });
    
    // Начало игры
    startButton.addEventListener('click', startGame);
    
    // Перезапуск игры
    restartButton.addEventListener('click', () => {
        // Скрываем экран победы
        winScreen.style.display = 'none';
        
        // Сбрасываем игру
        resetGame();
        
        // Показываем экран выбора оружия
        weaponSelection.style.display = 'flex';
        gameInterface.style.display = 'none';
    });
    
    // Быстрый выбор оружия клавишами
    document.addEventListener('keydown', (event) => {
        if (weaponSelection.style.display !== 'none') {
            if (event.key === '1' || event.key === '2') {
                const player = event.shiftKey ? 'blue' : 'red';
                const weapon = event.key === '1' ? 'scorpion' : 'tesla';
                
                const option = document.querySelector(`.weapon-option[data-player="${player}"][data-weapon="${weapon}"]`);
                if (option) {
                    option.click();
                }
            }
            
            if (event.key === 'Enter' && redWeapon && blueWeapon) {
                startButton.click();
            }
        }
    });
});

// Начало игры
function startGame() {
    // Скрываем экран выбора
    weaponSelection.style.display = 'none';
    
    // Показываем игровой интерфейс
    gameInterface.style.display = 'block';
    
    // Устанавливаем отображение оружия
    redWeaponDisplay.textContent = redWeapon === 'scorpion' ? 'СКОРПИОН 🦂' : 'ТЕСЛА ⚡';
    blueWeaponDisplay.textContent = blueWeapon === 'scorpion' ? 'СКОРПИОН 🦂' : 'ТЕСЛА ⚡';
    
    // Показываем подсказки для Теслы
    if (redWeapon === 'tesla' || blueWeapon === 'tesla') {
        teslaHint.style.display = 'block';
    }
    
    // Показываем механики Теслы на панели управления
    if (redWeapon === 'tesla') {
        redTeslaMechanic.style.display = 'block';
        redTeslaInfo.style.display = 'block';
    }
    if (blueWeapon === 'tesla') {
        blueTeslaMechanic.style.display = 'block';
        blueTeslaInfo.style.display = 'block';
    }
    
    // Сбрасываем здоровье
    redHealth = maxHealth;
    blueHealth = maxHealth;
    updateHealthBars();
    
    // Сбрасываем перезарядку
    redCooldownTime = 0;
    blueCooldownTime = 0;
    redTeslaAttackCooldown = 0;
    blueTeslaAttackCooldown = 0;
    redCooldown.textContent = 'Готово';
    blueCooldown.textContent = 'Готово';
    
    // Очищаем снаряды и шарики
    activeProjectiles = [];
    activeTeslaBalls = [];
    activeZaps = [];
    
    // Создаем игроков - с задержкой для отрисовки DOM
    setTimeout(() => {
        createPlayers();
        
        // Запускаем игру
        gameActive = true;
        
        // Запускаем игровой цикл
        gameLoop();
    }, 100);
}

// Создание игроков
function createPlayers() {
    // Очищаем игровое поле
    gameArea.innerHTML = '';
    
    // Получаем размеры игрового поля после отображения
    const gameAreaRect = gameArea.getBoundingClientRect();
    const gameWidth = gameAreaRect.width;
    const gameHeight = gameAreaRect.height;
    
    // Создаем красного игрока
    redPlayer = document.createElement('div');
    redPlayer.className = 'player player-red';
    redPlayer.id = 'redPlayer';
    redPlayer.textContent = redWeapon === 'scorpion' ? '🦂' : '⚡';
    redPlayer.dataset.player = 'red';
    
    // Начальная позиция (левая сторона)
    const redX = Math.max(10, gameWidth * 0.2 - playerSize / 2);
    const redY = Math.max(10, gameHeight * 0.5 - playerSize / 2);
    
    redPlayer.style.position = 'absolute';
    redPlayer.style.left = `${redX}px`;
    redPlayer.style.top = `${redY}px`;
    redPlayer.style.width = `${playerSize}px`;
    redPlayer.style.height = `${playerSize}px`;
    
    gameArea.appendChild(redPlayer);
    
    // Создаем синего игрока
    bluePlayer = document.createElement('div');
    bluePlayer.className = 'player player-blue';
    bluePlayer.id = 'bluePlayer';
    bluePlayer.textContent = blueWeapon === 'scorpion' ? '🦂' : '⚡';
    bluePlayer.dataset.player = 'blue';
    
    // Начальная позиция (правая сторона)
    const blueX = Math.min(gameWidth - playerSize - 10, gameWidth * 0.8 - playerSize / 2);
    const blueY = Math.max(10, gameHeight * 0.5 - playerSize / 2);
    
    bluePlayer.style.position = 'absolute';
    bluePlayer.style.left = `${blueX}px`;
    bluePlayer.style.top = `${blueY}px`;
    bluePlayer.style.width = `${playerSize}px`;
    bluePlayer.style.height = `${playerSize}px`;
    
    gameArea.appendChild(bluePlayer);
}

// Игровой цикл
let lastTime = 0;
function gameLoop(timestamp) {
    if (!gameActive) return;
    
    const deltaTime = timestamp - lastTime || 0;
    lastTime = timestamp;
    
    // Обновляем перезарядку
    updateCooldowns(deltaTime);
    
    // Обновляем движение
    updateMovement(deltaTime);
    
    // Обновляем атаки
    updateAttacks();
    
    // Обновляем снаряды
    updateProjectiles(deltaTime);
    
    // Обновляем шарики Теслы
    updateTeslaBalls(deltaTime);
    
    // Обновляем молнии
    updateZaps();
    
    // Проверяем условия победы
    checkWinConditions();
    
    // Продолжаем цикл
    requestAnimationFrame(gameLoop);
}

// Обновление перезарядки
function updateCooldowns(deltaTime) {
    const deltaSeconds = deltaTime / 1000;
    
    // Перезарядка для Скорпиона и шариков Теслы
    if (redCooldownTime > 0) {
        redCooldownTime -= deltaSeconds;
        if (redCooldownTime < 0) redCooldownTime = 0;
    }
    
    if (blueCooldownTime > 0) {
        blueCooldownTime -= deltaSeconds;
        if (blueCooldownTime < 0) blueCooldownTime = 0;
    }
    
    // Отдельная перезарядка для удара током Теслы
    if (redTeslaAttackCooldown > 0) {
        redTeslaAttackCooldown -= deltaSeconds;
        if (redTeslaAttackCooldown < 0) redTeslaAttackCooldown = 0;
    }
    
    if (blueTeslaAttackCooldown > 0) {
        blueTeslaAttackCooldown -= deltaSeconds;
        if (blueTeslaAttackCooldown < 0) blueTeslaAttackCooldown = 0;
    }
    
    // Обновляем отображение перезарядки
    updateCooldownDisplay();
    
    // Обновляем счетчик шариков
    updateTeslaBallsCount();
}

// Обновление отображения перезарядки
function updateCooldownDisplay() {
    // Для красного игрока
    if (redWeapon === 'scorpion') {
        const cooldownPercent = (redCooldownTime / SCORPION_COOLDOWN) * 100;
        redCooldown.textContent = cooldownPercent > 0 ? 
            `Перезарядка: ${Math.ceil(redCooldownTime * 10) / 10}с` : 'Готово';
        redCooldown.style.color = cooldownPercent > 0 ? '#ff5555' : '#55ff55';
    } else if (redWeapon === 'tesla') {
        const ballCooldownPercent = (redCooldownTime / TESLA_BALL_COOLDOWN) * 100;
        const attackCooldownPercent = (redTeslaAttackCooldown / TESLA_ATTACK_COOLDOWN) * 100;
        
        if (ballCooldownPercent > 0) {
            redCooldown.textContent = `Шарик: ${Math.ceil(redCooldownTime * 10) / 10}с`;
            redCooldown.style.color = '#ff5555';
        } else if (attackCooldownPercent > 0) {
            redCooldown.textContent = `Ток: ${Math.ceil(redTeslaAttackCooldown * 10) / 10}с`;
            redCooldown.style.color = '#ffaa55';
        } else {
            redCooldown.textContent = 'Готово';
            redCooldown.style.color = '#55ff55';
        }
    }
    
    // Для синего игрока
    if (blueWeapon === 'scorpion') {
        const cooldownPercent = (blueCooldownTime / SCORPION_COOLDOWN) * 100;
        blueCooldown.textContent = cooldownPercent > 0 ? 
            `Перезарядка: ${Math.ceil(blueCooldownTime * 10) / 10}с` : 'Готово';
        blueCooldown.style.color = cooldownPercent > 0 ? '#ff5555' : '#55ff55';
    } else if (blueWeapon === 'tesla') {
        const ballCooldownPercent = (blueCooldownTime / TESLA_BALL_COOLDOWN) * 100;
        const attackCooldownPercent = (blueTeslaAttackCooldown / TESLA_ATTACK_COOLDOWN) * 100;
        
        if (ballCooldownPercent > 0) {
            blueCooldown.textContent = `Шарик: ${Math.ceil(blueCooldownTime * 10) / 10}с`;
            blueCooldown.style.color = '#ff5555';
        } else if (attackCooldownPercent > 0) {
            blueCooldown.textContent = `Ток: ${Math.ceil(blueTeslaAttackCooldown * 10) / 10}с`;
            blueCooldown.style.color = '#ffaa55';
        } else {
            blueCooldown.textContent = 'Готово';
            blueCooldown.style.color = '#55ff55';
        }
    }
}

// Получение времени перезарядки для оружия
function getWeaponCooldown(player) {
    const weapon = player === 'red' ? redWeapon : blueWeapon;
    return weapon === 'scorpion' ? SCORPION_COOLDOWN : TESLA_BALL_COOLDOWN;
}

// Получение урона для оружия
function getWeaponDamage(player) {
    const weapon = player === 'red' ? redWeapon : blueWeapon;
    return weapon === 'scorpion' ? SCORPION_DAMAGE : TESLA_DAMAGE;
}

// Обновление движения
function updateMovement(deltaTime) {
    if (!redPlayer || !bluePlayer) return;
    
    const speed = 300; // Пикселей в секунду
    const moveDistance = speed * (deltaTime / 1000);
    
    // Получаем текущие позиции
    let redX = parseInt(redPlayer.style.left) || 0;
    let redY = parseInt(redPlayer.style.top) || 0;
    let blueX = parseInt(bluePlayer.style.left) || 0;
    let blueY = parseInt(bluePlayer.style.top) || 0;
    
    // Получаем размеры игрового поля
    const gameAreaRect = gameArea.getBoundingClientRect();
    const gameWidth = gameAreaRect.width;
    const gameHeight = gameAreaRect.height;
    
    // Движение красного игрока
    if (keysPressed['w'] && redY > 0) {
        redY -= moveDistance;
        redPlayer.classList.add('player-moving');
    }
    if (keysPressed['s'] && redY < gameHeight - playerSize) {
        redY += moveDistance;
        redPlayer.classList.add('player-moving');
    }
    if (keysPressed['a'] && redX > 0) {
        redX -= moveDistance;
        redPlayer.classList.add('player-moving');
    }
    if (keysPressed['d'] && redX < gameWidth - playerSize) {
        redX += moveDistance;
        redPlayer.classList.add('player-moving');
    }
    
    // Убираем класс движения
    setTimeout(() => {
        if (redPlayer) redPlayer.classList.remove('player-moving');
    }, 100);
    
    redPlayer.style.left = `${redX}px`;
    redPlayer.style.top = `${redY}px`;
    
    // Движение синего игрока
    if (keysPressed['ArrowUp'] && blueY > 0) {
        blueY -= moveDistance;
        bluePlayer.classList.add('player-moving');
    }
    if (keysPressed['ArrowDown'] && blueY < gameHeight - playerSize) {
        blueY += moveDistance;
        bluePlayer.classList.add('player-moving');
    }
    if (keysPressed['ArrowLeft'] && blueX > 0) {
        blueX -= moveDistance;
        bluePlayer.classList.add('player-moving');
    }
    if (keysPressed['ArrowRight'] && blueX < gameWidth - playerSize) {
        blueX += moveDistance;
        bluePlayer.classList.add('player-moving');
    }
    
    // Убираем класс движения
    setTimeout(() => {
        if (bluePlayer) bluePlayer.classList.remove('player-moving');
    }, 100);
    
    bluePlayer.style.left = `${blueX}px`;
    bluePlayer.style.top = `${blueY}px`;
}

// Обновление атак
function updateAttacks() {
    // Проверяем зажатие для удара током Теслы
    checkTeslaHoldAttack();
}

// Проверка зажатия клавиш для удара током Теслы
function checkTeslaHoldAttack() {
    // Красный игрок
    if (redWeapon === 'tesla' && keysPressed['f'] && redAttackHolding && redTeslaAttackCooldown <= 0) {
        // Зажатие F = удар током
        teslaChainAttack('red');
        redTeslaAttackCooldown = TESLA_ATTACK_COOLDOWN;
    }
    
    // Синий игрок
    if (blueWeapon === 'tesla' && keysPressed[' '] && blueAttackHolding && blueTeslaAttackCooldown <= 0) {
        // Зажатие пробела = удар током
        teslaChainAttack('blue');
        blueTeslaAttackCooldown = TESLA_ATTACK_COOLDOWN;
    }
}

// Обработка нажатий клавиш атаки
document.addEventListener('keydown', (event) => {
    const key = event.key;
    
    // Обработка нажатия F (красный игрок)
    if (key === 'f' && redWeapon === 'tesla') {
        if (!keysPressed['f']) {
            redAttackStartTime = Date.now();
            redAttackHolding = false;
        }
        keysPressed['f'] = true;
    }
    
    // Обработка нажатия пробела (синий игрок)
    if (key === ' ' && blueWeapon === 'tesla') {
        if (!keysPressed[' ']) {
            blueAttackStartTime = Date.now();
            blueAttackHolding = false;
        }
        keysPressed[' '] = true;
        event.preventDefault(); // Предотвращаем прокрутку
    }
    
    // Обработка клавиш движения
    if (keysPressed.hasOwnProperty(key)) {
        keysPressed[key] = true;
        
        // Предотвращаем прокрутку страницы при нажатии стрелок
        if (key.startsWith('Arrow')) {
            event.preventDefault();
        }
    }
});

// Обработка отпускания клавиш атаки
document.addEventListener('keyup', (event) => {
    const key = event.key;
    
    // Обработка отпускания F (красный игрок)
    if (key === 'f' && redWeapon === 'tesla') {
        keysPressed['f'] = false;
        const pressDuration = Date.now() - redAttackStartTime;
        
        // Если нажатие было короткое (не зажатие) и нет перезарядки
        if (pressDuration < PRESS_THRESHOLD && redCooldownTime <= 0) {
            // Короткое нажатие = выпуск шарика
            const attackerRect = redPlayer.getBoundingClientRect();
            const targetRect = bluePlayer.getBoundingClientRect();
            createTeslaBall(attackerRect, targetRect, 'red');
            redCooldownTime = TESLA_BALL_COOLDOWN; // 2 секунды перезарядки
        }
        
        redAttackHolding = false;
    }
    
    // Обработка отпускания пробела (синий игрок)
    if (key === ' ' && blueWeapon === 'tesla') {
        keysPressed[' '] = false;
        const pressDuration = Date.now() - blueAttackStartTime;
        
        // Если нажатие было короткое (не зажатие) и нет перезарядки
        if (pressDuration < PRESS_THRESHOLD && blueCooldownTime <= 0) {
            // Короткое нажатие = выпуск шарика
            const attackerRect = bluePlayer.getBoundingClientRect();
            const targetRect = redPlayer.getBoundingClientRect();
            createTeslaBall(attackerRect, targetRect, 'blue');
            blueCooldownTime = TESLA_BALL_COOLDOWN; // 2 секунды перезарядки
        }
        
        blueAttackHolding = false;
        event.preventDefault();
    }
    
    // Обработка отпускания клавиш движения
    if (keysPressed.hasOwnProperty(key)) {
        keysPressed[key] = false;
        
        if (key.startsWith('Arrow')) {
            event.preventDefault();
        }
    }
});

// Проверка зажатия клавиш в игровом цикле
setInterval(() => {
    if (gameActive) {
        // Красный игрок
        if (keysPressed['f'] && redWeapon === 'tesla') {
            const pressDuration = Date.now() - redAttackStartTime;
            if (pressDuration >= PRESS_THRESHOLD) {
                redAttackHolding = true;
            }
        }
        
        // Синий игрок
        if (keysPressed[' '] && blueWeapon === 'tesla') {
            const pressDuration = Date.now() - blueAttackStartTime;
            if (pressDuration >= PRESS_THRESHOLD) {
                blueAttackHolding = true;
            }
        }
    }
}, 50);

// Обработка нажатий для Скорпиона
document.addEventListener('keydown', (event) => {
    if (!gameActive) return;
    
    const key = event.key;
    
    // Скорпион красного игрока
    if (key === 'f' && redWeapon === 'scorpion' && redCooldownTime <= 0) {
        const attackerRect = redPlayer.getBoundingClientRect();
        const targetRect = bluePlayer.getBoundingClientRect();
        createProjectile(attackerRect, targetRect, 'red');
        redCooldownTime = SCORPION_COOLDOWN;
    }
    
    // Скорпион синего игрока
    if (key === ' ' && blueWeapon === 'scorpion' && blueCooldownTime <= 0) {
        const attackerRect = bluePlayer.getBoundingClientRect();
        const targetRect = redPlayer.getBoundingClientRect();
        createProjectile(attackerRect, targetRect, 'blue');
        blueCooldownTime = SCORPION_COOLDOWN;
        event.preventDefault();
    }
});

// Атака Теслы цепным током
function teslaChainAttack(attacker) {
    const isRed = attacker === 'red';
    const attackerElement = isRed ? redPlayer : bluePlayer;
    const targetElement = isRed ? bluePlayer : redPlayer;
    
    if (!attackerElement || !targetElement) return;
    
    const attackerRect = attackerElement.getBoundingClientRect();
    const targetRect = targetElement.getBoundingClientRect();
    const gameAreaRect = gameArea.getBoundingClientRect();
    
    // Ищем путь для цепи тока через ВСЕ шарики
    const chainPath = findTeslaChainPathAllBalls(attacker, attackerRect, targetRect);
    
    if (chainPath.length > 0) {
        // Создаем молнии по всей цепи
        createTeslaChainLightning(chainPath, attacker, gameAreaRect);
        
        // Наносим урон противнику
        applyDamage(attacker, TESLA_DAMAGE);
        createHitEffect(targetRect, gameAreaRect);
        
        // Разряжаем все шарики в цепи
        for (const node of chainPath) {
            if (node.type === 'ball' && node.ball) {
                dischargeTeslaBall(node.ball);
            }
        }
        
        return true;
    }
    
    return false;
}

// Поиск пути для цепи тока через ВСЕ шарики (и красные, и синие)
function findTeslaChainPathAllBalls(attacker, startRect, targetRect) {
    const gameAreaRect = gameArea.getBoundingClientRect();
    
    // Начальная точка (атакующий игрок)
    const startPoint = {
        x: startRect.left + startRect.width / 2,
        y: startRect.top + startRect.height / 2,
        type: 'player',
        attacker: attacker,
        id: 'start'
    };
    
    // Конечная точка (противник)
    const targetPoint = {
        x: targetRect.left + targetRect.width / 2,
        y: targetRect.top + targetRect.height / 2,
        type: 'player',
        attacker: attacker === 'red' ? 'blue' : 'red',
        id: 'target'
    };
    
    // Собираем все узлы (игроки + ВСЕ шарики)
    const nodes = [startPoint, targetPoint];
    
    // Добавляем ВСЕ шарики (и красные, и синие)
    for (let i = 0; i < activeTeslaBalls.length; i++) {
        const ball = activeTeslaBalls[i];
        const ballRect = ball.element.getBoundingClientRect();
        nodes.push({
            x: ballRect.left + ballRect.width / 2,
            y: ballRect.top + ballRect.height / 2,
            type: 'ball',
            ball: ball,
            charged: ball.charged,
            attacker: ball.attacker,
            id: `ball_${i}`
        });
    }
    
    // Проверяем прямое соединение от игрока к противнику
    const directDistance = Math.sqrt(
        Math.pow(targetPoint.x - startPoint.x, 2) + 
        Math.pow(targetPoint.y - startPoint.y, 2)
    );
    
    if (directDistance <= TESLA_MAX_RANGE) {
        return [startPoint, targetPoint];
    }
    
    // Ищем цепь через шарики (алгоритм поиска в ширину)
    return findChainPathBFSAllBalls(nodes, startPoint, targetPoint);
}

// Поиск пути цепи через ВСЕ шарики (BFS)
function findChainPathBFSAllBalls(nodes, start, target) {
    const visited = new Set();
    const queue = [{node: start, path: [start], distance: 0}];
    
    visited.add(start.id);
    
    while (queue.length > 0) {
        const current = queue.shift();
        const currentNode = current.node;
        
        // Если дошли до цели
        if (currentNode === target) {
            return current.path;
        }
        
        // Ищем соседние узлы в радиусе TESLA_MAX_RANGE
        for (const neighbor of nodes) {
            if (visited.has(neighbor.id)) continue;
            
            const distance = Math.sqrt(
                Math.pow(neighbor.x - currentNode.x, 2) + 
                Math.pow(neighbor.y - currentNode.y, 2)
            );
            
            // Заряженные шарики увеличивают дальность
            const maxRange = (currentNode.charged && currentNode.type === 'ball') ? 
                TESLA_MAX_RANGE * 1.5 : TESLA_MAX_RANGE;
            
            if (distance <= maxRange) {
                visited.add(neighbor.id);
                queue.push({
                    node: neighbor,
                    path: [...current.path, neighbor],
                    distance: current.distance + distance
                });
            }
        }
    }
    
    return []; // Путь не найден
}

// Создание молний по всей цепи
function createTeslaChainLightning(chainPath, attacker, gameAreaRect) {
    // Создаем молнии между всеми соседними узлами в цепи
    for (let i = 0; i < chainPath.length - 1; i++) {
        const from = chainPath[i];
        const to = chainPath[i + 1];
        
        createTeslaZap(
            from.x - gameAreaRect.left,
            from.y - gameAreaRect.top,
            to.x - gameAreaRect.left,
            to.y - gameAreaRect.top,
            attacker
        );
    }
}

// Создать молнию Теслы
function createTeslaZap(startX, startY, endX, endY, attacker) {
    const zap = document.createElement('div');
    zap.className = 'tesla-zap';
    
    // Длина и угол молнии
    const dx = endX - startX;
    const dy = endY - startY;
    const length = Math.sqrt(dx * dx + dy * dy);
    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
    
    zap.style.position = 'absolute';
    zap.style.left = `${startX}px`;
    zap.style.top = `${startY}px`;
    zap.style.width = `${length}px`;
    zap.style.height = '8px';
    zap.style.transform = `rotate(${angle}deg)`;
    zap.style.transformOrigin = '0 0';
    
    // Цвет молнии зависит от игрока
    if (attacker === 'red') {
        zap.style.background = 'linear-gradient(to right, transparent, #ff416c, transparent)';
        zap.style.boxShadow = '0 0 10px #ff416c, 0 0 20px #ff416c';
    } else {
        zap.style.background = 'linear-gradient(to right, transparent, #2193b0, transparent)';
        zap.style.boxShadow = '0 0 10px #2193b0, 0 0 20px #2193b0';
    }
    
    gameArea.appendChild(zap);
    
    // Сохраняем молнию
    activeZaps.push({
        element: zap,
        startTime: Date.now()
    });
}

// Создание снаряда для Скорпиона
function createProjectile(attackerRect, targetRect, attacker) {
    const damage = SCORPION_DAMAGE;
    
    // Создаем элемент снаряда
    const projectile = document.createElement('div');
    projectile.className = 'projectile scorpion-projectile';
    projectile.dataset.attacker = attacker;
    
    // Начальная позиция (центр атакующего)
    const attackerCenterX = attackerRect.left + attackerRect.width / 2;
    const attackerCenterY = attackerRect.top + attackerRect.height / 2;
    
    // Цель (центр цели)
    const targetCenterX = targetRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top + targetRect.height / 2;
    
    // Направление
    const dx = targetCenterX - attackerCenterX;
    const dy = targetCenterY - attackerCenterY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance === 0) return; // Не стреляем в себя
    
    const speed = 800; // пикселей в секунду
    
    // Позиция снаряда относительно игрового поля
    const gameAreaRect = gameArea.getBoundingClientRect();
    const startX = attackerCenterX - gameAreaRect.left - 10; // 10 = половина ширины снаряда
    const startY = attackerCenterY - gameAreaRect.top - 10;
    
    projectile.style.position = 'absolute';
    projectile.style.left = `${startX}px`;
    projectile.style.top = `${startY}px`;
    projectile.style.width = '20px';
    projectile.style.height = '20px';
    
    gameArea.appendChild(projectile);
    
    // Сохраняем снаряд для обновления
    const projectileData = {
        element: projectile,
        x: startX,
        y: startY,
        vx: (dx / distance) * speed,
        vy: (dy / distance) * speed,
        attacker: attacker,
        damage: damage,
        createdTime: Date.now(),
        type: 'scorpion'
    };
    
    activeProjectiles.push(projectileData);
}

// Создание шарика Теслы при коротком нажатии
function createTeslaBall(attackerRect, targetRect, attacker) {
    // Создаем элемент шарика
    const ball = document.createElement('div');
    ball.className = 'tesla-ball';
    ball.dataset.attacker = attacker;
    
    // Начальная позиция (центр атакующего)
    const attackerCenterX = attackerRect.left + attackerRect.width / 2;
    const attackerCenterY = attackerRect.top + attackerRect.height / 2;
    
    // Цель (центр цели)
    const targetCenterX = targetRect.left + targetRect.width / 2;
    const targetCenterY = targetRect.top + targetRect.height / 2;
    
    // Направление
    const dx = targetCenterX - attackerCenterX;
    const dy = targetCenterY - attackerCenterY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance === 0) return; // Не стреляем в себя
    
    const speed = 200; // Медленная скорость для шариков Теслы
    
    // Позиция шарика относительно игрового поля
    const gameAreaRect = gameArea.getBoundingClientRect();
    const startX = attackerCenterX - gameAreaRect.left - 15; // 15 = половина ширины шарика
    const startY = attackerCenterY - gameAreaRect.top - 15;
    
    ball.style.position = 'absolute';
    ball.style.left = `${startX}px`;
    ball.style.top = `${startY}px`;
    ball.style.width = '30px';
    ball.style.height = '30px';
    ball.style.borderRadius = '50%';
    
    // ВСЕ шарики голубые (синие)
    ball.style.background = 'radial-gradient(circle, #2193b0, #6dd5ed)';
    ball.style.boxShadow = '0 0 15px #2193b0, 0 0 30px #6dd5ed';
    
    gameArea.appendChild(ball);
    
    // Сохраняем шарик для обновления
    const ballData = {
        element: ball,
        x: startX,
        y: startY,
        vx: (dx / distance) * speed,
        vy: (dy / distance) * speed,
        attacker: attacker,
        createdTime: Date.now(),
        type: 'tesla-ball',
        charged: false, // Шарик не заряжен изначально
        chargeTime: 0
    };
    
    activeTeslaBalls.push(ballData);
}

// Зарядить шарик Теслы
function chargeTeslaBall(ball) {
    ball.charged = true;
    ball.chargeTime = Date.now();
    ball.element.classList.add('charged');
    ball.element.classList.add('ball-charged-effect');
    
    // При заряде шарик становится желтым
    ball.element.style.background = 'radial-gradient(circle, #ffff00, #ff8800)';
    ball.element.style.boxShadow = '0 0 20px #ffff00, 0 0 40px #ff8800';
    
    // Автоматическая разрядка через 5 секунд
    setTimeout(() => {
        if (ball.charged && ball.element.parentNode) {
            dischargeTeslaBall(ball);
        }
    }, 5000);
}

// Разрядить шарик Теслы
function dischargeTeslaBall(ball) {
    ball.charged = false;
    ball.element.classList.remove('charged');
    ball.element.classList.remove('ball-charged-effect');
    
    // Возвращаем голубой цвет
    ball.element.style.background = 'radial-gradient(circle, #2193b0, #6dd5ed)';
    ball.element.style.boxShadow = '0 0 15px #2193b0, 0 0 30px #6dd5ed';
}

// Обновление снарядов
function updateProjectiles(deltaTime) {
    const deltaSeconds = deltaTime / 1000;
    const gameAreaRect = gameArea.getBoundingClientRect();
    
    // Обновляем снаряды
    for (let i = activeProjectiles.length - 1; i >= 0; i--) {
        const proj = activeProjectiles[i];
        
        // Обновляем позицию
        proj.x += proj.vx * deltaSeconds;
        proj.y += proj.vy * deltaSeconds;
        
        proj.element.style.left = `${proj.x}px`;
        proj.element.style.top = `${proj.y}px`;
        
        // Проверяем попадание
        const target = proj.attacker === 'red' ? bluePlayer : redPlayer;
        if (!target) continue;
        
        const targetRect = target.getBoundingClientRect();
        
        // Пересчитываем позицию снаряда в абсолютных координатах
        const projAbsX = gameAreaRect.left + proj.x + 10; // +10 чтобы попасть в центр снаряда
        const projAbsY = gameAreaRect.top + proj.y + 10;
        
        if (projAbsX > targetRect.left && projAbsX < targetRect.right &&
            projAbsY > targetRect.top && projAbsY < targetRect.bottom) {
            
            // Наносим урон
            applyDamage(proj.attacker, proj.damage);
            createHitEffect(targetRect, gameAreaRect);
            
            // Удаляем снаряд
            proj.element.remove();
            activeProjectiles.splice(i, 1);
            continue;
        }
        
        // Проверяем выход за границы или слишком долгое время жизни
        if (proj.x < -50 || proj.x > gameAreaRect.width + 50 || 
            proj.y < -50 || proj.y > gameAreaRect.height + 50 ||
            Date.now() - proj.createdTime > 3000) { // 3 секунды максимум
            
            if (proj.element.parentNode) {
                proj.element.remove();
            }
            activeProjectiles.splice(i, 1);
        }
    }
}

// Обновление шариков Теслы
function updateTeslaBalls(deltaTime) {
    const deltaSeconds = deltaTime / 1000;
    const gameAreaRect = gameArea.getBoundingClientRect();
    
    // Обновляем шарики Теслы
    for (let i = activeTeslaBalls.length - 1; i >= 0; i--) {
        const ball = activeTeslaBalls[i];
        
        // Двигаем шарики (медленно дрейфуют)
        ball.x += ball.vx * deltaSeconds * 0.3; // Медленное движение
        ball.y += ball.vy * deltaSeconds * 0.3;
        
        ball.element.style.left = `${ball.x}px`;
        ball.element.style.top = `${ball.y}px`;
        
        // Автоматическая зарядка шариков при столкновении друг с другом
        for (let j = 0; j < activeTeslaBalls.length; j++) {
            if (i !== j) {
                const otherBall = activeTeslaBalls[j];
                const dx = (ball.x + 15) - (otherBall.x + 15);
                const dy = (ball.y + 15) - (otherBall.y + 15);
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                // Если шарики близко (менее 40px), они могут зарядить друг друга
                if (distance < 40) {
                    if (otherBall.charged && !ball.charged) {
                        chargeTeslaBall(ball);
                    } else if (ball.charged && !otherBall.charged) {
                        chargeTeslaBall(otherBall);
                    }
                }
            }
        }
        
        // Проверяем выход за границы или слишком долгое время жизни
        if (ball.x < -50 || ball.x > gameAreaRect.width + 50 || 
            ball.y < -50 || ball.y > gameAreaRect.height + 50 ||
            Date.now() - ball.createdTime > 15000) { // 15 секунд максимум для шариков
            
            if (ball.element.parentNode) {
                ball.element.remove();
            }
            activeTeslaBalls.splice(i, 1);
        }
    }
}

// Обновление молний
function updateZaps() {
    for (let i = activeZaps.length - 1; i >= 0; i--) {
        const zap = activeZaps[i];
        
        // Удаляем старые молнии
        if (Date.now() - zap.startTime > 300) {
            if (zap.element.parentNode) {
                zap.element.remove();
            }
            activeZaps.splice(i, 1);
        }
    }
}

// Обновление счетчика шариков
function updateTeslaBallsCount() {
    if (redWeapon === 'tesla') {
        const redBalls = activeTeslaBalls.filter(ball => ball.attacker === 'red').length;
        redBallsCount.textContent = redBalls;
        redTeslaInfo.style.display = 'block';
    }
    
    if (blueWeapon === 'tesla') {
        const blueBalls = activeTeslaBalls.filter(ball => ball.attacker === 'blue').length;
        blueBallsCount.textContent = blueBalls;
        blueTeslaInfo.style.display = 'block';
    }
}

// Нанесение урона
function applyDamage(attacker, damage) {
    if (attacker === 'red') {
        blueHealth -= damage;
        blueHealth = Math.max(0, blueHealth);
        updateHealthBars();
        
        // Эффект получения урона для синего
        if (bluePlayer) {
            bluePlayer.classList.add('player-damaged');
            setTimeout(() => {
                if (bluePlayer) bluePlayer.classList.remove('player-damaged');
            }, 200);
        }
    } else {
        redHealth -= damage;
        redHealth = Math.max(0, redHealth);
        updateHealthBars();
        
        // Эффект получения урона для красного
        if (redPlayer) {
            redPlayer.classList.add('player-damaged');
            setTimeout(() => {
                if (redPlayer) redPlayer.classList.remove('player-damaged');
            }, 200);
        }
    }
}

// Создание эффекта попадания
function createHitEffect(targetRect, gameAreaRect) {
    const effect = document.createElement('div');
    effect.className = 'hit-effect';
    
    // Позиция относительно игрового поля
    const effectX = targetRect.left + targetRect.width / 2 - gameAreaRect.left - 30;
    const effectY = targetRect.top + targetRect.height / 2 - gameAreaRect.top - 30;
    
    effect.style.position = 'absolute';
    effect.style.left = `${effectX}px`;
    effect.style.top = `${effectY}px`;
    effect.style.width = '60px';
    effect.style.height = '60px';
    
    gameArea.appendChild(effect);
    
    // Удаляем эффект через 300 мс
    setTimeout(() => {
        if (effect.parentNode) {
            effect.remove();
        }
    }, 300);
}

// Обновление полос здоровья
function updateHealthBars() {
    // Ограничиваем здоровье
    redHealth = Math.max(0, Math.min(redHealth, maxHealth));
    blueHealth = Math.max(0, Math.min(blueHealth, maxHealth));
    
    // Обновляем полосы
    const redPercent = (redHealth / maxHealth) * 100;
    const bluePercent = (blueHealth / maxHealth) * 100;
    
    redHealthBar.style.width = `${redPercent}%`;
    blueHealthBar.style.width = `${bluePercent}%`;
    
    // Обновляем текст
    redHealthText.textContent = `${Math.ceil(redHealth)} / ${maxHealth} HP`;
    blueHealthText.textContent = `${Math.ceil(blueHealth)} / ${maxHealth} HP`;
    
    // Меняем цвет при низком здоровье
    redHealthText.style.color = redHealth < 5 ? '#ff5555' : '#ffffff';
    blueHealthText.style.color = blueHealth < 5 ? '#ff5555' : '#ffffff';
    
    // Эффект при получении урона
    if (redPlayer) {
        if (redPercent < 30) {
            redPlayer.style.boxShadow = '0 0 20px #ff0000';
            redPlayer.classList.add('low-health');
        } else {
            redPlayer.style.boxShadow = '0 0 15px rgba(0, 0, 0, 0.7)';
            redPlayer.classList.remove('low-health');
        }
    }
    
    if (bluePlayer) {
        if (bluePercent < 30) {
            bluePlayer.style.boxShadow = '0 0 20px #ff0000';
            bluePlayer.classList.add('low-health');
        } else {
            bluePlayer.style.boxShadow = '0 0 15px rgba(0, 0, 0, 0.7)';
            bluePlayer.classList.remove('low-health');
        }
    }
}

// Проверка условий победы
function checkWinConditions() {
    if (redHealth <= 0 || blueHealth <= 0) {
        gameActive = false;
        
        // Определяем победителя
        let winner;
        if (redHealth <= 0 && blueHealth <= 0) {
            winner = 'draw';
        } else if (redHealth <= 0) {
            winner = 'blue';
        } else {
            winner = 'red';
        }
        
        // Показываем экран победы
        showWinScreen(winner);
    }
}

// Показать экран победы
function showWinScreen(winner) {
    if (winner === 'draw') {
        winTitle.textContent = 'НИЧЬЯ!';
        winMessage.textContent = 'Оба игрока пали в бою';
        winTitle.style.color = '#ffcc00';
    } else if (winner === 'red') {
        winTitle.textContent = 'ПОБЕДА КРАСНОГО!';
        winMessage.textContent = 'Красный игрок одержал победу';
        winTitle.style.color = '#ff416c';
    } else {
        winTitle.textContent = 'ПОБЕДА СИНЕГО!';
        winMessage.textContent = 'Синий игрок одержал победу';
        winTitle.style.color = '#2193b0';
    }
    
    winScreen.style.display = 'flex';
}

// Сброс игры
function resetGame() {
    // Сброс выбора оружия
    redWeapon = null;
    blueWeapon = null;
    
    // Сброс выбора на экране
    document.querySelectorAll('.weapon-option').forEach(opt => {
        opt.classList.remove('selected');
    });
    
    document.getElementById('redSelected').textContent = 'Нет выбора';
    document.getElementById('blueSelected').textContent = 'Нет выбора';
    
    // Деактивируем кнопку старта
    startButton.disabled = true;
    startButton.innerHTML = 'НАЧАТЬ БИТВУ';
    
    // Очищаем снаряды и шарики
    activeProjectiles.forEach(proj => {
        if (proj.element && proj.element.parentNode) proj.element.remove();
    });
    activeTeslaBalls.forEach(ball => {
        if (ball.element && ball.element.parentNode) ball.element.remove();
    });
    activeZaps.forEach(zap => {
        if (zap.element && zap.element.parentNode) zap.element.remove();
    });
    activeProjectiles = [];
    activeTeslaBalls = [];
    activeZaps = [];
    
    // Сброс состояний клавиш
    for (let key in keysPressed) {
        keysPressed[key] = false;
    }
    
    // Сброс флагов атаки
    redAttackHolding = false;
    blueAttackHolding = false;
    redAttackStartTime = 0;
    blueAttackStartTime = 0;
    
    // Сброс игроков
    redPlayer = null;
    bluePlayer = null;
    
    // Скрываем подсказки Теслы
    teslaHint.style.display = 'none';
    redTeslaInfo.style.display = 'none';
    blueTeslaInfo.style.display = 'none';
    redTeslaMechanic.style.display = 'none';
    blueTeslaMechanic.style.display = 'none';
}

// Обработка изменения размера окна
window.addEventListener('resize', () => {
    if (gameActive && redPlayer && bluePlayer) {
        // Получаем текущие размеры игрового поля
        const gameAreaRect = gameArea.getBoundingClientRect();
        const gameWidth = gameAreaRect.width;
        const gameHeight = gameAreaRect.height;
        
        // Ограничиваем позиции игроков при изменении размера окна
        const redX = Math.max(0, Math.min(gameWidth - playerSize, parseInt(redPlayer.style.left) || 0));
        const redY = Math.max(0, Math.min(gameHeight - playerSize, parseInt(redPlayer.style.top) || 0));
        const blueX = Math.max(0, Math.min(gameWidth - playerSize, parseInt(bluePlayer.style.left) || 0));
        const blueY = Math.max(0, Math.min(gameHeight - playerSize, parseInt(bluePlayer.style.top) || 0));
        
        redPlayer.style.left = `${redX}px`;
        redPlayer.style.top = `${redY}px`;
        bluePlayer.style.left = `${blueX}px`;
        bluePlayer.style.top = `${blueY}px`;
    }
});