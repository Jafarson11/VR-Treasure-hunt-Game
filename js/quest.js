// Quest States
const QUEST_STATES = {
    FIND_UNICORN: 'unicorn',
    FIND_DEER: 'deer',
    FIND_BOOK: 'book',
    FIND_CAT: 'cat',
    WIN: 'win',
    LOSE: 'lose'
};

var currentQuest = QUEST_STATES.FIND_UNICORN;
var questProgress = 1;
var correctPill = 'blue'; // Correct answer

// Quest locations
const questLocations = {
    unicorn: { x: 14.64, y: 0.5, z: 4.42 },
    deer: { x: 2.68, y: 0.5, z: 15.25 },
    book: { x: 9.62, y: 0.5, z: 1.86 },
    cat: { x: -13.74, y: 0.5, z: 8.62 }
};

// Quest data with auto-popup messages
const questData = {
    [QUEST_STATES.FIND_UNICORN]: {
        location: 'unicorn',
        title: "Find the Unicorn Skeleton",
        hint: '🦄 "Seek the bones of the fallen legend..."',
        
        popupTitle: "🦄 The Unicorn's Spirit",
        popupMessage: `You've discovered the ancient unicorn skeleton!

The spirit whispers: "Brave seeker, you have found me. The path to treasure continues... Seek the Sacred Deer who guards the northern woods. Follow the glowing markers to find your way."`,
        
        nextQuest: QUEST_STATES.FIND_DEER
    },
    
[QUEST_STATES.FIND_DEER]: {
    location: 'deer',
    title: "Find the Sacred Deer",
    hint: '🦌 "Seek the guardian with antlers in the northern clearing"',  // Clean text
    
    popupTitle: "🦌 The Sacred Deer",
    popupMessage: `The majestic deer stands before you with knowing eyes.

It speaks telepathically: "Well done, traveler. The unicorn has guided you wisely. Your next destination is the Ancient Library. Find the Book of Knowledge hidden among the ruins to the east."`,
    
    nextQuest: QUEST_STATES.FIND_BOOK
},

    
    [QUEST_STATES.FIND_BOOK]: {
        location: 'book',
        title: "Find the Ancient Book",
        hint: '📖 "Seek wisdom in ancient pages..."',
        
        popupTitle: "📖 The Book of Knowledge",
        popupMessage: `An ancient tome glows before you, its pages filled with mystical text.

The book reveals: "Seeker of treasure, you have proven your dedication. Now face the final guardian - the legendary Knight Cat who guards the western tent. There, your ultimate choice awaits..."`,
        
        nextQuest: QUEST_STATES.FIND_CAT
    },
    
    [QUEST_STATES.FIND_CAT]: {
        location: 'cat',
        title: "Find the Knight Cat",
        hint: '🐱⚔️ "Face the final guardian..."',
        
        popupTitle: "🐱⚔️ The Knight Cat's Challenge",
        popupMessage: "The armored Knight Cat awaits with your final test...",
        
        nextQuest: null
    }
};

// Update quest
function updateQuest(questState) {
    currentQuest = questState;
    const quest = questData[questState];
    
    if (quest) {
        document.getElementById('quest-text').textContent = quest.title;
        document.getElementById('hint-text').textContent = quest.hint;
        // FIX: Show correct total (4 locations, not more)
        const totalSteps = 4;
        document.getElementById('progress-text').textContent = `Progress: Step ${Math.min(questProgress, totalSteps)} of ${totalSteps}`;
    }
}


// Initialize quest
function initQuest() {
    currentQuest = QUEST_STATES.FIND_UNICORN;
    questProgress = 1;
    updateQuest(QUEST_STATES.FIND_UNICORN);
}

// Get current quest data
function getCurrentQuestData() {
    return questData[currentQuest];
}

// Get current target location
function getCurrentTargetLocation() {
    const quest = questData[currentQuest];
    if (quest && quest.location) {
        return questLocations[quest.location];
    }
    return null;
}

console.log('📖 Quest system loaded');
