// ============================================
// STATE MANAGEMENT
// ============================================
const state = {
    learnedParts: new Set(),
    currentPart: null
};

// ============================================
// DOM ELEMENTS
// ============================================
const modal = document.getElementById('popup-modal');
const hebrewText = document.getElementById('hebrew-text');
const transliterationText = document.getElementById('transliteration-text');
const englishText = document.getElementById('english-text');
const closeBtn = document.querySelector('.close-btn');
const learnedCount = document.getElementById('learned-count');
const hearBtn = document.getElementById('hear-btn');
const bodyParts = document.querySelectorAll('.body-part');

// ============================================
// EVENT LISTENERS
// ============================================
function initializeEventListeners() {
    // Add click event to all body parts
    bodyParts.forEach(part => {
        part.addEventListener('click', handleBodyPartClick);
        
        // Add touch support for mobile
        part.addEventListener('touchstart', (e) => {
            e.preventDefault();
            handleBodyPartClick.call(part, e);
        });
    });
    
    // Close modal events
    closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // Keyboard support
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
    
    // Pronunciation button
    hearBtn.addEventListener('click', handlePronunciation);
}

// ============================================
// BODY PART CLICK HANDLER
// ============================================
function handleBodyPartClick(e) {
    const part = this;
    const hebrew = part.getAttribute('data-hebrew');
    const transliteration = part.getAttribute('data-transliteration');
    const english = part.getAttribute('data-english');
    
    // Store current part data
    state.currentPart = {
        element: part,
        hebrew,
        transliteration,
        english
    };
    
    // Mark as learned
    if (!state.learnedParts.has(part.id)) {
        state.learnedParts.add(part.id);
        part.classList.add('clicked');
        updateLearnedCount();
        celebrateNewWord();
    }
    
    // Update modal content
    hebrewText.textContent = hebrew;
    transliterationText.textContent = transliteration;
    englishText.textContent = english;
    
    // Show modal
    openModal();
    
    // Add animation to the clicked part
    animateBodyPart(part);
}

// ============================================
// MODAL FUNCTIONS
// ============================================
function openModal() {
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    
    // Add entrance animation to modal content
    const modalContent = modal.querySelector('.modal-content');
    modalContent.style.animation = 'none';
    setTimeout(() => {
        modalContent.style.animation = 'modalSlideIn 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
    }, 10);
}

function closeModal() {
    modal.classList.remove('active');
    document.body.style.overflow = '';
}

// ============================================
// ANIMATIONS
// ============================================
function animateBodyPart(part) {
    // Create a ripple effect
    const bbox = part.getBBox();
    const centerX = bbox.x + bbox.width / 2;
    const centerY = bbox.y + bbox.height / 2;
    
    const svg = document.getElementById('body-svg');
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', centerX);
    circle.setAttribute('cy', centerY);
    circle.setAttribute('r', '5');
    circle.setAttribute('fill', 'none');
    circle.setAttribute('stroke', 'hsl(210, 100%, 56%)');
    circle.setAttribute('stroke-width', '2');
    circle.style.opacity = '0.8';
    
    svg.appendChild(circle);
    
    // Animate ripple
    let radius = 5;
    let opacity = 0.8;
    const interval = setInterval(() => {
        radius += 3;
        opacity -= 0.05;
        
        circle.setAttribute('r', radius);
        circle.style.opacity = opacity;
        
        if (opacity <= 0) {
            clearInterval(interval);
            svg.removeChild(circle);
        }
    }, 30);
}

function celebrateNewWord() {
    // Add confetti-like celebration
    createConfetti();
    
    // Bounce animation for the stats
    const statNumber = document.getElementById('learned-count');
    statNumber.classList.add('bounce');
    setTimeout(() => {
        statNumber.classList.remove('bounce');
    }, 600);
}

function createConfetti() {
    const colors = [
        'hsl(210, 100%, 56%)',
        'hsl(280, 60%, 60%)',
        'hsl(45, 100%, 60%)',
        'hsl(142, 71%, 45%)'
    ];
    
    for (let i = 0; i < 20; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.width = '10px';
        confetti.style.height = '10px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.borderRadius = '50%';
        confetti.style.left = '50%';
        confetti.style.top = '50%';
        confetti.style.pointerEvents = 'none';
        confetti.style.zIndex = '9999';
        
        document.body.appendChild(confetti);
        
        const angle = (Math.PI * 2 * i) / 20;
        const velocity = 100 + Math.random() * 100;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;
        
        let x = 0;
        let y = 0;
        let opacity = 1;
        
        const animation = setInterval(() => {
            x += vx * 0.016;
            y += vy * 0.016 + 200 * 0.016; // gravity
            opacity -= 0.02;
            
            confetti.style.transform = `translate(${x}px, ${y}px)`;
            confetti.style.opacity = opacity;
            
            if (opacity <= 0) {
                clearInterval(animation);
                document.body.removeChild(confetti);
            }
        }, 16);
    }
}

// ============================================
// PRONUNCIATION
// ============================================
function handlePronunciation() {
    if (!state.currentPart) return;
    
    const { transliteration } = state.currentPart;
    
    // Create a simple text-to-speech (note: this works in most browsers but might not sound perfect for Hebrew)
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(transliteration);
        utterance.lang = 'he-IL'; // Hebrew
        utterance.rate = 0.8; // Slower for learning
        
        // Try to find a Hebrew voice
        const voices = window.speechSynthesis.getVoices();
        const hebrewVoice = voices.find(voice => voice.lang.startsWith('he'));
        if (hebrewVoice) {
            utterance.voice = hebrewVoice;
        }
        
        window.speechSynthesis.speak(utterance);
        
        // Visual feedback
        hearBtn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            hearBtn.style.transform = 'scale(1)';
        }, 200);
    } else {
        alert('Text-to-speech is not supported in your browser. The pronunciation is: ' + transliteration);
    }
}

// Load voices (needed for Chrome)
if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
    };
}

// ============================================
// STATS UPDATE
// ============================================
function updateLearnedCount() {
    learnedCount.textContent = state.learnedParts.size;
}

// ============================================
// PROGRESSIVE ENHANCEMENT
// ============================================
function addHoverEffects() {
    bodyParts.forEach(part => {
        part.addEventListener('mouseenter', () => {
            const hebrew = part.getAttribute('data-hebrew');
            
            // Create tooltip
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = hebrew;
            tooltip.style.cssText = `
                position: absolute;
                background: hsla(220, 30%, 10%, 0.9);
                color: white;
                padding: 0.5rem 1rem;
                border-radius: 8px;
                font-family: 'Frank Ruhl Libre', serif;
                font-size: 1.25rem;
                pointer-events: none;
                z-index: 100;
                box-shadow: 0 4px 12px hsla(0, 0%, 0%, 0.3);
                animation: fadeIn 0.2s ease-out;
            `;
            
            // Position tooltip near cursor
            document.addEventListener('mousemove', updateTooltipPosition);
            
            function updateTooltipPosition(e) {
                tooltip.style.left = e.clientX + 15 + 'px';
                tooltip.style.top = e.clientY + 15 + 'px';
            }
            
            document.body.appendChild(tooltip);
            
            part.addEventListener('mouseleave', () => {
                document.removeEventListener('mousemove', updateTooltipPosition);
                if (tooltip.parentNode) {
                    tooltip.style.animation = 'fadeOut 0.2s ease-out';
                    setTimeout(() => {
                        if (tooltip.parentNode) {
                            document.body.removeChild(tooltip);
                        }
                    }, 200);
                }
            }, { once: true });
        });
    });
}

// ============================================
// LOCAL STORAGE PERSISTENCE
// ============================================
function saveProgress() {
    localStorage.setItem('hebrewBodyParts_learned', JSON.stringify([...state.learnedParts]));
}

function loadProgress() {
    const saved = localStorage.getItem('hebrewBodyParts_learned');
    if (saved) {
        const learned = JSON.parse(saved);
        learned.forEach(id => {
            state.learnedParts.add(id);
            const part = document.getElementById(id);
            if (part) {
                part.classList.add('clicked');
            }
        });
        updateLearnedCount();
    }
}

// Save progress when a new part is learned
function updateLearnedCountWithSave() {
    updateLearnedCount();
    saveProgress();
}

// Update the celebrateNewWord to save progress
const originalCelebrate = celebrateNewWord;
celebrateNewWord = function() {
    originalCelebrate();
    saveProgress();
};

// ============================================
// KEYBOARD NAVIGATION
// ============================================
let currentIndex = 0;
const bodyPartsArray = Array.from(bodyParts);

function setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
        if (modal.classList.contains('active')) return;
        
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
            e.preventDefault();
            currentIndex = (currentIndex + 1) % bodyPartsArray.length;
            highlightPart(bodyPartsArray[currentIndex]);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
            e.preventDefault();
            currentIndex = (currentIndex - 1 + bodyPartsArray.length) % bodyPartsArray.length;
            highlightPart(bodyPartsArray[currentIndex]);
        } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            bodyPartsArray[currentIndex].click();
        }
    });
}

function highlightPart(part) {
    // Remove previous highlights
    bodyPartsArray.forEach(p => p.style.outline = 'none');
    
    // Highlight current part
    part.style.outline = '3px solid hsl(45, 100%, 60%)';
    part.style.outlineOffset = '4px';
    
    // Scroll into view if needed
    part.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

// ============================================
// INITIALIZATION
// ============================================
function init() {
    console.log('🎓 Hebrew Body Parts Learning App initialized!');
    console.log(`📚 Total body parts: ${bodyParts.length}`);
    
    initializeEventListeners();
    loadProgress();
    addHoverEffects();
    setupKeyboardNavigation();
    
    // Welcome message
    setTimeout(() => {
        console.log('💡 Tip: Click on any body part to learn its Hebrew name!');
        console.log('⌨️  Use arrow keys to navigate and Enter to select');
    }, 1000);
}

// Wait for DOM to be fully loaded
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// ============================================
// EXTRAS: EASTER EGGS
// ============================================
let clickCount = 0;
document.addEventListener('click', () => {
    clickCount++;
    if (clickCount === 50) {
        alert('🎉 Wow! You\'re really enthusiastic about learning Hebrew! Keep it up! 🌟');
    }
});
