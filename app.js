// Application data and state
const appData = {
    narrative: {
        bootSequence: [
            "> INICIANDO PROTOCOLO DE ENLACE CUÁNTICO...",
            "> ESTABLECIENDO CONEXIÓN CON MARS DEEP SPACE NETWORK...",
            "> CONEXIÓN ESTABLECIDA.",
            "> CARGANDO INTERFAZ DE CONTROL DE MISIÓN A.U.R.O.R.A. v3.4...",
            "> BIENVENIDO, CADETE."
        ],
        briefingText: "CADETE, TENEMOS UNA SITUACIÓN CRÍTICA. EL SISTEMA A.U.R.O.R.A. (AUTOMATED UTILITY FOR RECONNAISSANCE AND ORBITAL RESEARCH ACTIVITIES) HA SUFRIDO DAÑOS SEVEROS TRAS UNA TORMENTA SOLAR INESPERADA. NUESTRAS MISIONES DE EXPLORACIÓN EN MARTE DEPENDEN DE ESTE SISTEMA. SIN A.U.R.O.R.A., PERDEMOS CONTACTO CON NUESTRAS BASES Y ROVERS EN EL PLANETA ROJO. NECESITAMOS QUE EJECUTES LOS PROTOCOLOS DE RECUPERACIÓN INMEDIATAMENTE. ¿ESTÁS PREPARADO/A PARA ESTA MISIÓN?"
    },
    timing: {
        typewriterSpeed: 30,
        bootSequenceDelay: 800,
        crisisPhaseDelay: 6000,
        alarmDuration: 2500
    }
};

let currentPhase = 'boot';

// Simple audio simulator
class AudioSimulator {
    constructor() {
        this.audioContext = null;
        this.enabled = false;
    }

    async initialize() {
        if (this.enabled) return;
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            this.enabled = true;
        } catch (e) {
            console.log('Audio not available');
        }
    }

    playSound(freq, duration, type = 'sine') {
        if (!this.enabled) return;
        try {
            const osc = this.audioContext.createOscillator();
            const gain = this.audioContext.createGain();
            osc.connect(gain);
            gain.connect(this.audioContext.destination);
            osc.frequency.value = freq;
            osc.type = type;
            gain.gain.setValueAtTime(0.1, this.audioContext.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
            osc.start();
            osc.stop(this.audioContext.currentTime + duration);
        } catch (e) {
            // Silent fail
        }
    }

    playTyping() {
        this.playSound(800 + Math.random() * 200, 0.1, 'square');
    }

    playAlarm() {
        this.playSound(440, 2.5, 'sawtooth');
    }

    playUI() {
        this.playSound(1200, 0.2, 'sine');
    }
}

const audio = new AudioSimulator();

// Utility functions
function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function showPhase(phaseId) {
    console.log(`Switching to phase: ${phaseId}`);
    document.querySelectorAll('.phase').forEach(p => p.classList.add('hidden'));
    const phase = document.getElementById(phaseId);
    if (phase) {
        phase.classList.remove('hidden');
        currentPhase = phaseId;
    }
}

async function typeText(elementId, text, speed = appData.timing.typewriterSpeed) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    element.textContent = '';
    for (let i = 0; i < text.length; i++) {
        element.textContent += text[i];
        audio.playTyping();
        await sleep(speed);
    }
}

// Phase functions
async function startBootSequence() {
    console.log('Phase 1: Boot sequence starting');
    showPhase('bootSequence');
    
    const bootText = document.getElementById('bootText');
    if (!bootText) return;
    
    bootText.innerHTML = '';
    
    for (const line of appData.narrative.bootSequence) {
        const div = document.createElement('div');
        bootText.appendChild(div);
        
        for (let i = 0; i < line.length; i++) {
            div.textContent += line[i];
            audio.playTyping();
            await sleep(appData.timing.typewriterSpeed);
        }
        
        await sleep(appData.timing.bootSequenceDelay);
    }
    
    await sleep(2000);
    startSystemPhase();
}

async function startSystemPhase() {
    console.log('Phase 2: System interface starting');
    showPhase('systemInterface');
    
    await sleep(appData.timing.crisisPhaseDelay);
    await startCrisis();
}

async function startCrisis() {
    console.log('Crisis: Starting emergency sequence');
    
    const status = document.getElementById('systemStatus');
    const errors = document.getElementById('errorMessages');
    const interface = document.getElementById('systemInterface');
    
    if (status && errors && interface) {
        status.classList.add('critical');
        const statusText = status.querySelector('.status-text');
        if (statusText) {
            statusText.textContent = '¡ALERTA! ¡SEÑAL CRÍTICA!';
        }
        
        audio.playAlarm();
        interface.classList.add('glitch-active');
        errors.classList.remove('hidden');
        
        await sleep(appData.timing.alarmDuration);
        
        for (let i = 0; i < 8; i++) {
            await sleep(150 + Math.random() * 200);
            interface.classList.toggle('glitch-active');
        }
    }
    
    await sleep(2000);
    startBriefing();
}

async function startBriefing() {
    console.log('Phase 3: Briefing starting');
    showPhase('briefingPhase');
    
    await typeText('briefingText', appData.narrative.briefingText, 25);
    
    const button = document.getElementById('readyButton');
    if (button) {
        button.classList.remove('hidden');
        
        // Direct onclick assignment
        button.onclick = function() {
            console.log('Ready button clicked!');
            audio.playUI();
            startMissionHub();
            return false;
        };
        
        // Also add event listener as backup
        button.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Ready button event listener triggered');
            audio.playUI();
            startMissionHub();
        });
        
        console.log('Ready button is now active and clickable');
    }
}

function startMissionHub() {
    console.log('Phase 4: Mission hub starting');
    showPhase('missionHub');
    
    const protocol1 = document.getElementById('protocol1');
    if (protocol1) {
        protocol1.onclick = function() {
            console.log('Protocol 1 clicked!');
            audio.playUI();
            showModal();
            return false;
        };
        
        protocol1.addEventListener('click', function(e) {
            e.preventDefault();
            console.log('Protocol 1 event listener triggered');
            audio.playUI();
            showModal();
        });
        
        console.log('Protocol 1 is now active and clickable');
    }
}

function showModal() {
    console.log('Modal: Showing level selection');
    const modal = document.getElementById('levelModal');
    if (modal) {
        modal.classList.remove('hidden');
        
        // Setup level buttons
        const buttons = document.querySelectorAll('.level-button');
        buttons.forEach(button => {
            button.onclick = function() {
                console.log('Level button clicked!');
                audio.playUI();
                const url = this.getAttribute('data-url');
                redirectToMission(url);
                return false;
            };
        });
        
        // Modal close
        modal.onclick = function(e) {
            if (e.target === modal) {
                modal.classList.add('hidden');
            }
        };
    }
}

function redirectToMission(url) {
    console.log(`Redirecting to: ${url}`);
    alert(`¡MISIÓN SELECCIONADA!\n\nDestino: ${url}\n\nEn la implementación real, serías redirigido al repositorio de GitHub correspondiente.\n\n¡Buena suerte, cadete!`);
}

// Atmospheric effects
function addEffects() {
    // Scanlines flicker
    setInterval(() => {
        if (Math.random() < 0.08) {
            const scanlines = document.querySelector('.scanlines');
            if (scanlines) {
                scanlines.style.opacity = '0.7';
                setTimeout(() => scanlines.style.opacity = '1', 80);
            }
        }
    }, 1500);
    
    // Screen flicker
    setInterval(() => {
        if (Math.random() < 0.03) {
            document.body.style.filter = 'brightness(1.15)';
            setTimeout(() => document.body.style.filter = 'brightness(1)', 40);
        }
    }, 800);
}

// Initialize everything
function init() {
    console.log('=== AURORA TERMINAL INITIALIZING ===');
    
    // Enable audio on first interaction
    document.addEventListener('click', () => audio.initialize(), { once: true });
    
    // Start atmospheric effects
    setTimeout(addEffects, 1000);
    
    // Start the application
    setTimeout(startBootSequence, 300);
}

// Debug shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.shiftKey) {
        switch(e.key) {
            case '1': startBootSequence(); break;
            case '2': startSystemPhase(); break;
            case '3': startBriefing(); break;
            case '4': startMissionHub(); break;
            case 'M': showModal(); break;
        }
    }
});

// Start when page loads
document.addEventListener('DOMContentLoaded', init);

// Export for debugging
window.auroraDebug = {
    showPhase,
    startBootSequence,
    startBriefing,
    startMissionHub,
    showModal,
    currentPhase,
    audio
};