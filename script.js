// --- Constantes Físicas ---
// Constante de Planck (h): 4.135667696 × 10^-15 eV·s
const H_PLANCK_EV_S = 4.135667696e-15; 
// Conversión de 10^14 Hz a Hz. La entrada del usuario está en 10^14 Hz.
const FREQ_SCALER = 1e14; 

/**
 * Función principal: Calcula y actualiza el simulador.
 */
function calcularFotoelectrico() {
    // 1. Obtener valores de entrada y elementos DOM
    const freqInput = document.getElementById('frequency');
    const workInput = document.getElementById('workFunction');
    const intensityRange = document.getElementById('intensity');
    const intensityValueSpan = document.getElementById('intensityValue');

    const f_raw = parseFloat(freqInput.value); // Frecuencia en 10^14 Hz
    const phi = parseFloat(workInput.value); // Función de Trabajo en eV
    const intensity = parseInt(intensityRange.value); // Intensidad (0-100)

    // Actualizar el valor de intensidad mostrado
    intensityValueSpan.textContent = `${intensity}%`;

    // Validar entradas
    if (isNaN(f_raw) || isNaN(phi) || f_raw < 0 || phi < 0) {
        document.getElementById('resultMessage').textContent = "⚠️ Error: Introduce valores válidos y positivos.";
        document.getElementById('resultMessage').className = 'message inactive';
        clearElectrons();
        return;
    }

    // 2. Cálculos de Física
    const f = f_raw * FREQ_SCALER; 
    const E_photon = H_PLANCK_EV_S * f;
    const f0 = phi / H_PLANCK_EV_S;
    const f0_scaled = f0 / FREQ_SCALER;
    const E_k = E_photon - phi;

    // 3. Mostrar Resultados (Usando la sintaxis LaTeX para que MathJax la interprete)
    document.getElementById('photonEnergy').textContent = `${E_photon.toFixed(3)}`;
    document.getElementById('thresholdFreq').innerHTML = `$${f0_scaled.toFixed(3)} \\times 10^{14}$ Hz`; 
    document.getElementById('kineticEnergy').textContent = `${E_k.toFixed(3)}`;

    // 4. Lógica y Mensajes
    const messageDiv = document.getElementById('resultMessage');
    
    if (E_k > 0) {
        // La emisión es posible (la frecuencia es suficiente)
        if (intensity > 0) {
            // Si hay intensidad, hay emisión y se simula.
            messageDiv.textContent = `✅ Emisión de electrones. Energía cinética: ${E_k.toFixed(3)} eV. Mayor intensidad = más electrones.`;
            messageDiv.className = 'message active';
            simularEmision(E_k, intensity);
        } else {
            // La frecuencia es suficiente, pero si la intensidad es cero, no hay fotones.
            messageDiv.textContent = `⚠️ Frecuencia suficiente, pero la Intensidad es CERO. No hay fotones, no hay emisión.`;
            messageDiv.className = 'message inactive';
            clearElectrons();
        }
    } else {
        // La emisión es imposible (la frecuencia es insuficiente)
        messageDiv.innerHTML = `❌ No hay emisión. La frecuencia es menor que la frecuencia umbral ($${f0_scaled.toFixed(2)} \\times 10^{14}$ Hz). La intensidad NO afecta.`;
        messageDiv.className = 'message inactive';
        clearElectrons();
    }
    
    // 5. Renderizado de MathJax para resultados dinámicos.
    if (window.MathJax) {
        MathJax.typesetPromise();
    }
}


// --- Lógica de Visualización/Animación ---

const ELECTRON_CONTAINER = document.getElementById('electronContainer');
const ELECTRON_COUNT_MAX = 20;

function clearElectrons() {
    // Detiene cualquier animación en curso
    ELECTRON_CONTAINER.innerHTML = ''; 
    // Limpia el temporizador para evitar acumulación de llamadas
    if (window.electronTimer) {
        clearTimeout(window.electronTimer);
    }
}

/**
 * Simula la emisión de electrones (animación)
 */
function simularEmision(Ek, intensity) {
    clearElectrons(); // Limpiar antes de empezar
    
    // Si la intensidad es cero o la energía es insuficiente, no se simula la emisión
    if (intensity === 0 || Ek <= 0) return;

    // La energía cinética determina la velocidad (tiempo de animación)
    const BASE_TIME = 3; 
    const travelTime = BASE_TIME / (1 + Math.log10(Ek + 1)); 

    // La intensidad determina la frecuencia de aparición de electrones
    const appearanceRateMs = 2000 / (intensity + 1); // 2000ms / (100+1) -> ~20ms (rápido) | 2000ms / 1 -> 2000ms (lento)
    
    let electronCount = 0;
    
    // Función recursiva para crear un flujo continuo de electrones
    function spawnElectron() {
        if (electronCount < ELECTRON_COUNT_MAX * 5) { // Limitar el total en el tiempo para no sobrecargar
            crearElectron(travelTime);
            electronCount++;
            // Usar window.electronTimer para poder detenerlo con clearElectrons
            window.electronTimer = setTimeout(spawnElectron, appearanceRateMs); 
        } else {
            // Reiniciar el contador después de un ciclo para mantener el flujo
            electronCount = 0; 
            window.electronTimer = setTimeout(spawnElectron, appearanceRateMs);
        }
    }

    spawnElectron(); // Iniciar el ciclo
}

function crearElectron(travelTime) {
    const electron = document.createElement('div');
    electron.className = 'electron';
    
    const containerWidth = ELECTRON_CONTAINER.clientWidth;
    const plateHeight = 30; 
    
    // Posición inicial aleatoria en la parte superior de la placa
    const initialX = (containerWidth * 0.1) + Math.random() * (containerWidth * 0.8);
    const initialY = ELECTRON_CONTAINER.clientHeight - plateHeight;

    electron.style.left = `${initialX}px`;
    electron.style.top = `${initialY}px`;
    
    // Destino aleatorio fuera del contenedor (simula la expulsión)
    const finalX = initialX + (Math.random() - 0.5) * 100; 
    const finalY = -10; 

    ELECTRON_CONTAINER.appendChild(electron);

    requestAnimationFrame(() => {
        electron.style.transitionDuration = `${travelTime}s`;
        electron.style.transform = `translate(${finalX - initialX}px, ${finalY - initialY}px)`;
    });

    // Remover el electrón cuando termine su animación
    setTimeout(() => {
        electron.remove();
    }, travelTime * 1000 + 50); 
}

// Nota: La inicialización se hace ahora en el body del HTML con onload="calcularFotoelectrico()"