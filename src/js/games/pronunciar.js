// Código de la actividad "Pronunciación"
    let palabrasPronunciacion;
    let indicePalabraActual;

    function iniciarPronunciar(leccionSeleccionada) {
        palabrasPronunciacion = leccionSeleccionada.palabras.map(p => p.aleman);
        indicePalabraActual = 0;
        mezclarPalabras(palabrasPronunciacion);
        mostrarPalabraPronunciacion();
    }

    function mezclarPalabras(array){
        array.sort(() => Math.random() - 0.5);
    }

    function mostrarPalabraPronunciacion() {
        const actividadJuego = document.getElementById("actividad-juego");
        
        if (indicePalabraActual >= palabrasPronunciacion.length) {
            if (actividadJuego) actividadJuego.innerHTML = '<p>¡Has completado todas las palabras!</p>';
            return;
        }
        const palabraActual = palabrasPronunciacion[indicePalabraActual];
        if (actividadJuego) {
            actividadJuego.innerHTML = `
                <h3>Pronuncia esta palabra en alemán:</h3>
                <p style="font-size: 24px; font-weight: bold;">${palabraActual}</p>
                <button id="btn-escuchar-pronunciacion">Escuchar</button>
                <button id="btn-pronunciar">Pronunciar</button>
                <p id="feedback-pronunciacion"></p>
            `;
        }
        const btnEscuchar = document.getElementById('btn-escuchar-pronunciacion');
        if (btnEscuchar) btnEscuchar.addEventListener('click', () => reproducirPronunciacion(palabraActual));
        const btnPronunciar = document.getElementById('btn-pronunciar');
        if (btnPronunciar) btnPronunciar.addEventListener('click', () => iniciarReconocimientoVoz(palabraActual));
    }

    function reproducirPronunciacion(palabra) {
        const utterance = new SpeechSynthesisUtterance(palabra);
        utterance.lang = 'de-DE';
        speechSynthesis.speak(utterance);
    }

    function iniciarReconocimientoVoz(palabraCorrecta) {
        if (!('webkitSpeechRecognition' in window)) {
            alert('Tu navegador no soporta reconocimiento de voz.');
            return;
        }
        const reconocimiento = new webkitSpeechRecognition();
        reconocimiento.lang = 'de-DE';
        reconocimiento.interimResults = false;
        reconocimiento.maxAlternatives = 1;
        const feedbackEl = document.getElementById('feedback-pronunciacion');
        if (feedbackEl) {
            feedbackEl.textContent = '🎙️ Escuchando...';
            feedbackEl.style.color = 'black';
        }
        reconocimiento.start();
        reconocimiento.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            const similitud = 1 - (calcularSimilitud(transcript.toLowerCase(), palabraCorrecta.toLowerCase()) / Math.max(transcript.length, palabraCorrecta.length));
            console.log(`Transcripción: "${transcript}", Similitud: ${similitud}`);
            if (similitud > 0.7) { // 70% de similitud como umbral
                if (feedbackEl) {
                    feedbackEl.textContent = '¡Correcto! Muy buena pronunciación.';
                    feedbackEl.style.color = 'green';
                }
                sonidoCorrcto.play();
                puntos++;

                // <<< INTEGRACIÓN RACHA >>>
                actualizarRacha(); 
                // <<< FIN INTEGRACIÓN RACHA >>>
                
                actualizarPuntos();
                localStorage.setItem('puntosTotales', puntos.toString());
                indicePalabraActual++;
                setTimeout(mostrarPalabraPronunciacion, 2000);
            } else {
                if (feedbackEl) {
                    feedbackEl.textContent = `Incorrecto. Pronunciaste: "${transcript}". La palabra correcta es "${palabraCorrecta}". Inténtalo de nuevo.`;
                    feedbackEl.style.color = 'red';
                }
                sonidoIncorrecto.play();
                puntos = Math.max(0, puntos - 1);
                actualizarPuntos();
            }
        };
        reconocimiento.onerror = (event) => {
            console.error('Error de reconocimiento:', event.error);
            if (event.error === 'no-speech' && feedbackEl) {
                feedbackEl.textContent = 'No se detectó ninguna voz. Inténtalo de nuevo.';
            } else if (feedbackEl) {
                feedbackEl.textContent = 'Error al reconocer tu voz.';
            }
        };
    }

    // Función de Levenshtein
    function calcularSimilitud(a, b) {
        if (a.length === 0) return b.length;
        if (b.length === 0) return a.length;
        const matrix = Array(b.length + 1).fill(null).map(() => Array(a.length + 1).fill(null));
        for (let i = 0; i <= a.length; i++) { matrix[0][i] = i; }
        for (let j = 0; j <= b.length; j++) { matrix[j][0] = j; }
        for (let j = 1; j <= b.length; j++) {
            for (let i = 1; i <= a.length; i++) {
                const cost = a[i - 1] === b[j - 1] ? 0 : 1;
                matrix[j][i] = Math.min(matrix[j][i - 1] + 1, matrix[j - 1][i] + 1, matrix[j - 1][i - 1] + cost);
            }
        }
        return matrix[b.length][a.length];
    }
