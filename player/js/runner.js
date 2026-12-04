/* ============================================================================
 *  runner.js  -  EXECUTA A CENA
 * ----------------------------------------------------------------------------
 *  O QUE É: O "motor": lê os comandos de uma cena (ShowChara, setText, showBG...) um por um, na ordem, e manda cada um para commands.js.
 *      Também cuida de CANCELAR (botão Stop / trocar de cena) e das ESPERAS (esperar um clique, esperar um tempo).
 *  O QUE VOCÊ PODE MUDAR AQUI: Pouca coisa. Para mudar quanto tempo o Auto espera, veja settings.js (AUTO_TEXT_WAIT).
 *  NÃO MEXA: A forma como as esperas são canceladas (todas usam o "signal" da cena). Se uma espera nova não for cancelável, o botão Stop deixa de funcionar nela.
 *  TRABALHA JUNTO COM: commands.js (o que cada comando faz), loader.js (entrega o arquivo de cena), preload.js e overlays.js (antes da cena começar).
 * ============================================================================ */
//////////////////////////////////////////////////////////////////////
// Controle da cena (pode ser cancelada)
//////////////////////////////////////////////////////////////////////
/*
 * Aborted
 * O QUE FAZ: Um tipo de "aviso interno" usado para interromper uma cena. Quando você aperta Stop, todas as esperas da cena são encerradas lançando este aviso; ele sobe até startRun() e é ignorado em silêncio.
 *      Não é um erro de verdade.
 */
function Aborted() {}
Aborted.prototype = Object.create(Error.prototype);

/*
 * checkAbort(ctx)
 * O QUE FAZ: Se a cena já foi cancelada, interrompe quem chamou (lançando Aborted). É chamada antes de cada passo importante para a cena parar logo depois do Stop.
 */
function checkAbort(ctx) {
	if (ctx.signal.aborted) {
		throw new Aborted();
	}
}

/*
 * stopRun(keepStage)
 * O QUE FAZ: Para a cena que está tocando (se houver) e, se keepStage for false, limpa a tela.
 * PARÂMETROS: keepStage = true quando vem logo outra cena (ex.: passagem da parte "a" para a "h"): a tela não é limpa.
 */
function stopRun(keepStage) {
	if (currentCtx) {
		let ctx = currentCtx;
		currentCtx = null;
		ctx.clickResolver = null;
		ctx.controller.abort();
	}
	if (!keepStage) {
		clearStage();
	}
}

/*
 * startRun(cfg, sceneId, type, extra)
 * O QUE FAZ: Cria o "pacote" da cena (ctx) e começa a executá-la com runScenario(). Guarda no ctx: o conteúdo do arquivo (cfg), as imagens carregadas, os personagens
 *      em cena, a lista de coisas que faltaram, o botão de cancelar (controller) etc.
 * PARÂMETROS: cfg = o conteúdo do arquivo de cena (a variável "config").
 *      sceneId, type = quais cena e parte ("a", "h" ou "story").
 *      extra.skipTap = true para pular a barra TAP (passagem automática entre histórias).
 * DICA: Se acontecer um erro inesperado, ele aparece na linha de aviso embaixo da tela e no Console (F12).
 */
function startRun(cfg, sceneId, type, extra) {
	let controller = new AbortController();
	let ctx = {
		cfg: cfg,
		scene: sceneId,
		type: type,
		controller: controller,
		signal: controller.signal,
		images: new Map(),		// endereço -> imagem já carregada
		failed: [],				// endereços que não puderam ser carregados
		skipTap: !!(extra && extra.skipTap),	// Passagem automática para a próxima história: sem a faixa "TAP"
		resetLock: false,		// Igual ao resetLock do jogo: true durante o par voz + texto
		clickResolver: null,	// Preenchido enquanto a cena espera um clique
		chars: new Map(),		// id do personagem -> { el (a caixa), body (a imagem), key (o nome no comando) }
		flash: {}				// "white" / "black" -> a camada branca ou preta que está na tela
	};
	currentCtx = ctx;
	runScenario(ctx).catch(function(e) {
		if (e instanceof Aborted) {
			return;
		}
		console.error(e);
		if (currentCtx === ctx) {
			showLoading(false);
			setStatus("Error: " + (e && e.message ? e.message : e), true);
		}
	});
}

/*
 * runScenario(ctx)
 * O QUE FAZ: A cena do começo ao fim:
 *      1. limpa a tela, escolhe vertical/horizontal, mostra "Loading....." e carrega todas as imagens (preloadAll);
 *      2. pergunta sobre o som (askSound), na primeira vez;
 *      3. percorre a lista de comandos do arquivo. Quando um playVoice vem logo antes de um setText, os dois começam JUNTOS (como o jogo);
 *      4. um comando com defeito é só avisado no Console, a cena continua;
 *      5. no fim: se era a parte "a", vai para a "h"; se era uma história e a opção automática está ligada, vai para a próxima; senão volta ao "No scene playing".
 */
async function runScenario(ctx) {
	byId('loadWarnings').textContent = "";
	clearStage();
	setIdle(false);
	applyLayout(!!ctx.cfg.posSide, !!ctx.cfg.posTop);
	showLoading(true, "");
	await preloadAll(ctx);
	checkAbort(ctx);
	showLoading(false);
	await askSound(ctx);
	checkAbort(ctx);

	let list = ctx.cfg.scenario[ctx.cfg.scenario.current];
	let ended = false;
	for (let i = 0; i < list.length && !ended; i++) {
		checkAbort(ctx);
		let cmd = list[i];
		let next = list[i + 1];
		try {
			if (cmd.cmd === "playVoice" && next && next.cmd === "setText") {
				// Como o jogo: a voz e o texto começam juntos, e o texto é apagado quando os dois terminam
				// Par voz + texto: durante o par o modo Auto NÃO espera pelo texto; quem marca o ritmo é a voz.
				ctx.resetLock = true;
				await Promise.all([execCmd(ctx, cmd), execCmd(ctx, next)]);
				resetText();
				i++;
			} else {
				ctx.resetLock = false;
				ended = (await execCmd(ctx, cmd)) === "end";
			}
		} catch (e) {
			if (e instanceof Aborted) {
				throw e;
			}
			// Um comando com defeito não pode parar a cena inteira: só avisa no Console (F12)
			console.error("Command failed (" + cmd.cmd + "):", e);
		}
	}
	checkAbort(ctx);

	// A cena terminou normalmente
	currentCtx = null;
	if (ctx.type == "a") {
		loadStoryById(ctx.scene, "h", { chain: true });
	} else if (ctx.type == "story" && byId('autoNextStory').checked) {
		playStoryRelative(1, true);
	} else {
		finishToIdle();
	}
}

//////////////////////////////////////////////////////////////////////
// Esperas (todas podem ser canceladas)
//////////////////////////////////////////////////////////////////////
/*
 * delay(ctx, ms)
 * O QUE FAZ: Espera "ms" milissegundos e continua. É a espera padrão da cena e é CANCELÁVEL: se você apertar Stop, ela termina na hora.
 */
function delay(ctx, ms) {
	return new Promise(function(resolve, reject) {
		if (ctx.signal.aborted) {
			reject(new Aborted());
			return;
		}
		let onAbort = function() {
			clearTimeout(timer);
			reject(new Aborted());
		};
		let timer = setTimeout(function() {
			ctx.signal.removeEventListener('abort', onAbort);
			resolve();
		}, ms);
		ctx.signal.addEventListener('abort', onAbort, { once: true });
	});
}

/*
 * waitAdvance(ctx, timeoutMs)
 * O QUE FAZ: Espera você CLICAR (ou apertar Espaço/Enter). Se timeoutMs for maior que 0, também continua sozinha depois desse tempo (é o modo Auto).
 * PARÂMETROS: timeoutMs = 0 para esperar só o clique; ex.: 2000 para esperar até 2 segundos.
 */
function waitAdvance(ctx, timeoutMs) {
	return new Promise(function(resolve, reject) {
		if (ctx.signal.aborted) {
			reject(new Aborted());
			return;
		}
		let timer = null;
		let cleanup = function() {
			if (timer) {
				clearTimeout(timer);
			}
			ctx.signal.removeEventListener('abort', onAbort);
			ctx.clickResolver = null;
		};
		let onAbort = function() {
			cleanup();
			reject(new Aborted());
		};
		ctx.clickResolver = function() {
			cleanup();
			resolve();
		};
		ctx.signal.addEventListener('abort', onAbort, { once: true });
		if (timeoutMs > 0) {
			timer = setTimeout(function() {
				cleanup();
				resolve();
			}, timeoutMs);
		}
	});
}

/*
 * advance()
 * O QUE FAZ: "Avança": termina a espera por clique que estiver ativa. É chamada pelo clique na tela, pela janela de texto e pelas teclas Espaço/Enter.
 */
function advance() {
	if (currentCtx && currentCtx.clickResolver) {
		currentCtx.clickResolver();
	}
}

/*
 * isAuto()
 * O QUE FAZ: Responde true se o modo "Auto" está ligado (caixa "Advance" da página ou botão AUTO da tela).
 */
function isAuto() {
	return byId('advanceMode').value === "auto";
}

/*
 * voicesOn()
 * O QUE FAZ: Responde true se as vozes estão ligadas (caixa "Voices" da página ou botão de som da tela).
 */
function voicesOn() {
	return byId('cbVoices').checked;
}

/*
 * onModeChange()
 * O QUE FAZ: Quando você troca entre Click e Auto: atualiza os botões da tela e, se virou Auto, avança na hora (como o botão AUTO do jogo).
 */
function onModeChange() {
	syncButtons();
	if (isAuto()) {
		advance();
	}
}

/*
 * onVoiceCheckbox()
 * O QUE FAZ: Quando você liga/desliga as vozes: se desligou, o modo Auto também é desligado (como no jogo, pois sem voz o Auto perde o ritmo).
 */
function onVoiceCheckbox() {
	if (!voicesOn()) {
		byId('advanceMode').value = "click";	// Como no jogo: sem vozes, o modo Auto também é desligado
	}
	syncButtons();
}

