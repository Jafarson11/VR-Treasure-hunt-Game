// Game State
let gameState = {
    playerPosition: { x: 0, y: 0, z: 0 },
    visitedLocations: new Set()
};

const INTERACTION_DISTANCE = 3.0;

document.addEventListener('DOMContentLoaded', function() {
    const scene = document.querySelector('a-scene');
    if (scene.hasLoaded) {
        setupGame();
    } else {
        scene.addEventListener('loaded', setupGame);
    }
});

function setupGame() {
    console.log('✅ VR Treasure Hunt Started!');
    initQuest();
    startProximityDetection();
}

function startProximityDetection() {
    const player = document.getElementById('player');
    setInterval(() => {
        const playerPos = player.getAttribute('position');
        gameState.playerPosition = playerPos;
        updateDistanceDisplay();
        checkAllTriggers();
    }, 200);
}

function updateDistanceDisplay() {
    const targetLoc = getCurrentTargetLocation();
    if (!targetLoc) return;
    
    const distance = calculateDistance(gameState.playerPosition, targetLoc);
    const distanceDisplay = document.getElementById('distance-display');
    
    if (distance < INTERACTION_DISTANCE) {
        distanceDisplay.textContent = '🎯 TARGET REACHED!';
        distanceDisplay.style.color = '#00FF00';
    } else if (distance < 10) {
        distanceDisplay.textContent = `${distance.toFixed(1)}m - Close!`;
        distanceDisplay.style.color = '#FFD700';
    } else {
        distanceDisplay.textContent = `${distance.toFixed(1)}m away`;
        distanceDisplay.style.color = '#FFF';
    }
}

function checkAllTriggers() {
    const questInfo = getCurrentQuestData();
    if (!questInfo) return;
    
    const currentLocation = questInfo.location;
    if (gameState.visitedLocations.has(currentLocation)) return;
    
    const targetPos = questLocations[currentLocation];
    if (!targetPos) return;
    
    const distance = calculateDistance(gameState.playerPosition, targetPos);
    
    if (distance < INTERACTION_DISTANCE) {
        gameState.visitedLocations.add(currentLocation);
        
        const trigger = document.getElementById(`trigger-${currentLocation}`);
        if (trigger) trigger.setAttribute('visible', 'false');
        
        if (currentLocation === 'cat') {
            showPillChoice();
        } else {
            showAutoPopup(questInfo);
        }
    }
}

function calculateDistance(pos1, pos2) {
    const dx = pos1.x - pos2.x;
    const dy = pos1.y - pos2.y;
    const dz = pos1.z - pos2.z;
    return Math.sqrt(dx*dx + dy*dy + dz*dz);
}

function showAutoPopup(questInfo) {
    document.getElementById('popup-title').textContent = questInfo.popupTitle;
    document.getElementById('popup-message').textContent = questInfo.popupMessage;
    document.getElementById('auto-popup').style.display = 'flex';
}

function closePopup() {
    document.getElementById('auto-popup').style.display = 'none';
    const questInfo = getCurrentQuestData();
    questProgress++;
    if (questInfo.nextQuest) {
        setTimeout(() => progressToNextLocation(questInfo.nextQuest), 500);
    }
}

function showPillChoice() {
    document.getElementById('pill-popup').style.display = 'flex';
}

function selectPill(pill) {
    document.getElementById('pill-popup').style.display = 'none';
    if (pill === correctPill) {
        correctPillChosen();
    } else {
        wrongPillChosen();
    }
}

function correctPillChosen() {
    teleportToTreasureEnvironment();
}

// TELEPORT TO GREEK ROOM - SPAWN AT (-0.1, -0.3, 2.6) WITH SCALE 10x
function teleportToTreasureEnvironment() {
    console.log('🌀 Teleporting to Greek treasure room...');
    
    const scene = document.querySelector('a-scene');
    const mainEnvironment = document.getElementById('environment-model');
    const treasureContainer = document.getElementById('treasure-container');
    const mainSky = document.getElementById('main-sky');
    const treasureSky = document.getElementById('treasure-sky');
    const backgroundMusic = document.getElementById('background-music');
    const ui = document.getElementById('game-ui');
    
    setTimeout(() => {
        // Stop music
        if (backgroundMusic) {
            backgroundMusic.components.sound.stopSound();
        }
        
        // Hide main environment
        mainEnvironment.setAttribute('visible', 'false');
        mainSky.setAttribute('visible', 'false');
        
        // Hide UI and triggers
        document.querySelectorAll('.trigger-zone').forEach(t => t.setAttribute('visible', 'false'));
        if (ui) ui.style.display = 'none';
        
        // Show treasure room
        treasureContainer.setAttribute('position', '0 0 0');
        treasureContainer.setAttribute('visible', 'true');
        treasureSky.setAttribute('visible', 'true');
        
        // Remove old player
        const oldPlayer = document.getElementById('player');
        if (oldPlayer && oldPlayer.parentNode) {
            oldPlayer.parentNode.removeChild(oldPlayer);
        }
        
        // Create new player
        const newPlayer = document.createElement('a-entity');
        newPlayer.setAttribute('id', 'player');
        newPlayer.setAttribute('position', '-0.1 -0.3 2.6');
        newPlayer.setAttribute('rotation', '0 0 0');
        newPlayer.setAttribute('movement-controls', 'speed: 0.4; fly: false');
        
        const camera = document.createElement('a-camera');
        camera.setAttribute('position', '0 1.6 0');
        camera.setAttribute('look-controls', 'pointerLockEnabled: false');
        camera.setAttribute('wasd-controls', 'acceleration: 65');
        
        newPlayer.appendChild(camera);
        scene.appendChild(newPlayer);
        
        console.log('✅ Player spawned at (-0.1, -0.3, 2.6)');
        
        // Show victory popup after 2 seconds
        setTimeout(() => {
            const victoryPopup = document.getElementById('victory-popup');
            victoryPopup.style.display = 'flex';
            console.log('🏆 Victory popup displayed!');
            
            // Auto-close after 3 seconds with fade-out
            setTimeout(() => {
                victoryPopup.style.transition = 'opacity 0.5s ease-out';
                victoryPopup.style.opacity = '0';
                
                setTimeout(() => {
                    victoryPopup.style.display = 'none';
                    victoryPopup.style.opacity = '1'; // Reset opacity
                    console.log('✅ Victory popup auto-closed');
                }, 500);
                
            }, 3000);
            
        }, 2000);
        
    }, 300);
}

function wrongPillChosen() {
    const messageBox = document.getElementById('message-box');
    const messageText = document.getElementById('message-text');
    
    messageBox.style.cssText = `
        display: block; position: fixed; top: 50%; left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, #8B0000 0%, #FF0000 100%);
        padding: 40px; border: 3px solid #000; border-radius: 15px;
        z-index: 9999; max-width: 600px; text-align: center;
    `;
    
    messageText.innerHTML = `
        <h2 style="font-size: 48px; color: #FFF; margin: 0 0 20px 0;">💀 GAME OVER!</h2>
        <p style="font-size: 24px; color: #FFF; margin: 20px 0;">The Red Pill was wrong!</p>
        <button class="restart-button" onclick="restartGame()" style="margin-top: 30px; padding: 15px 40px;">🔄 Try Again</button>
    `;
    
    messageBox.classList.add('show');
}

function progressToNextLocation(nextQuest) {
    updateQuest(nextQuest);
    const nextQuestData = questData[nextQuest];
    const nextLocation = nextQuestData.location;
    const nextTrigger = document.getElementById(`trigger-${nextLocation}`);
    if (nextTrigger) {
        nextTrigger.setAttribute('visible', 'true');
        showMessage(`🗺️ New Quest: ${nextQuestData.title}`, 3000);
    }
}

function showMessage(text, duration = 3000) {
    const messageBox = document.getElementById('message-box');
    const messageText = document.getElementById('message-text');
    
    messageBox.style.cssText = `
        display: block; position: fixed; top: 50%; left: 50%;
        transform: translate(-50%, -50%); background: rgba(0, 0, 0, 0.9);
        padding: 30px; border: 2px solid #667eea; border-radius: 15px;
        z-index: 9999; max-width: 500px; text-align: center;
    `;
    
    messageText.textContent = text;
    messageText.style.cssText = 'color: #FFF; font-size: 20px; margin: 0;';
    messageBox.classList.add('show');
    
    setTimeout(() => {
        messageBox.classList.remove('show');
        setTimeout(() => messageBox.style.display = 'none', 500);
    }, duration);
}

function restartGame() {
    window.location.reload();
}

console.log('🎮 Game Ready!');
