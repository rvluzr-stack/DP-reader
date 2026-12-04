/* ============================================================================
 *  voices.js  -  AS VOZES
 * ----------------------------------------------------------------------------
 *  O QUE É: Toca os arquivos de voz (.aac e .ogg) das cenas. No modo Auto, a duração da voz marca o ritmo.
 *  O QUE VOCÊ PODE MUDAR AQUI: A pasta das vozes (voicePath) fica em settings.js. Esperas do Auto: AFTER_VOICE_DELAY e VOICE_OFF_AUTO_DELAY (settings.js).
 *  TRABALHA JUNTO COM: settings.js, runner.js (voicesOn / isAuto).
 * ============================================================================ */
//////////////////////////////////////////////////////////////////////
// Vozes
//////////////////////////////////////////////////////////////////////
/*
 * removeAllAudio()
 * O QUE FAZ: Para e remove qualquer voz que esteja tocando (só uma voz toca por vez).
 */
function removeAllAudio() {
	while (document.getElementsByTagName('audio').length > 0) {
		let audioEl = document.getElementsByTagName('audio')[0];
		audioEl.pause && audioEl.pause();
		audioEl.parentElement.removeChild(audioEl);
	}
}

/*
 * createVoice(value)
 * O QUE FAZ: Cria o player de áudio da voz (tenta o .aac e depois o .ogg) e devolve uma promessa que termina quando a voz acaba, ou quando nenhum dos dois arquivos existe.
 */
function createVoice(value) {
	return new Promise(function(resolve) {
		let audioDiv = byId('audioDiv');
		let newAudio = document.createElement('audio');
		newAudio.autoplay = true;
		let errors = 0;
		let sources = [["aac", "audio/aac"], ["ogg", "audio/ogg"]];
		for (let i = 0; i < sources.length; i++) {
			let source = document.createElement('source');
			source.src = voicePath + "/" + value + "." + sources[i][0];
			source.type = sources[i][1];
			source.addEventListener('error', function() {
				errors++;
				if (errors >= sources.length) {
					resolve();	// Nenhum dos dois arquivos existe
				}
			});
			newAudio.appendChild(source);
		}
		newAudio.addEventListener('ended', function() { resolve(); });
		newAudio.addEventListener('error', function() { resolve(); });
		audioDiv.appendChild(newAudio);
	});
}

/*
 * playVoice(ctx, value)
 * O QUE FAZ: Comando playVoice. Se as vozes estão ligadas, toca. No modo Auto: espera a voz acabar e mais AFTER_VOICE_DELAY ms; se as vozes estão desligadas, espera VOICE_OFF_AUTO_DELAY ms.
 */
async function playVoice(ctx, value) {
	removeAllAudio();
	if (voicesOn()) {
		let ended = createVoice(value);
		if (isAuto()) {
			// Modo Auto: a voz marca o ritmo
			await Promise.race([ended, new Promise(function(resolve, reject) {
				ctx.signal.addEventListener('abort', function() { reject(new Aborted()); }, { once: true });
			})]);
			await delay(ctx, GAME.AFTER_VOICE_DELAY);
		}
	} else if (isAuto()) {
		await delay(ctx, GAME.VOICE_OFF_AUTO_DELAY);
	}
}

