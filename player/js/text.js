/* ============================================================================
 *  text.js  -  A JANELA DE TEXTO
 * ----------------------------------------------------------------------------
 *  O QUE É: Escreve o texto letra por letra, espera o clique para a próxima página, entende as etiquetas dentro do texto e controla a setinha de "próximo".
 *      É o comportamento do jogo original (pnovel.message).
 *  O QUE VOCÊ PODE MUDAR AQUI: A velocidade de digitação: campo "Text speed" da página (valor inicial no ScenePlayer.html) e GAME.TEXT_SPEED (settings.js).
 *      Para ensinar uma ETIQUETA nova, acrescente um "else if" na função setText().
 *  NÃO MEXA: A ordem "esperar o clique -> apagar o texto" em pgWait.
 *  TRABALHA JUNTO COM: runner.js (esperas), effects.js (autoEffectsFromText), css/screen.css (cores de texto text_color_*).
 * ============================================================================ */
//////////////////////////////////////////////////////////////////////
// Texto (mesmo comportamento da janela de texto do jogo: pnovel.message)
//////////////////////////////////////////////////////////////////////
/*
 * resetText()
 * O QUE FAZ: Apaga todo o texto da janela.
 */
function resetText() {
	byId('pnovel-message').innerHTML = "";
}

/*
 * hasMessageText()
 * O QUE FAZ: Responde true se há texto escrito na janela (a setinha de próximo não conta).
 */
function hasMessageText() {
	let nodes = byId('pnovel-message').childNodes;
	for (let i = 0; i < nodes.length; i++) {
		if (nodes[i].id !== "message-navigate" && nodes[i].textContent !== "") {
			return true;
		}
	}
	return false;
}

/*
 * showNavigate()
 * O QUE FAZ: Coloca a setinha de "próximo" no fim do texto (se houver texto). É o círculo azul com ">" do jogo.
 */
function showNavigate() {
	let message = byId('pnovel-message');
	if (hasMessageText() && !byId('message-navigate')) {
		let nav = document.createElement('span');
		nav.id = "message-navigate";
		message.appendChild(nav);
	}
}

/*
 * hideNavigate()
 * O QUE FAZ: Tira a setinha de "próximo".
 */
function hideNavigate() {
	let nav = byId('message-navigate');
	if (nav) {
		nav.parentElement.removeChild(nav);
	}
}

/*
 * pgWait(ctx, force)
 * O QUE FAZ: O FIM DE UMA PÁGINA: mostra a setinha, espera e apaga o texto.
 *      Modo Click: espera o seu clique.
 *      Modo Auto: espera AUTO_TEXT_WAIT ms (um clique adianta). Mas no par voz+texto o Auto não espera aqui.
 * PARÂMETROS: force = true para esperar SEMPRE um clique, mesmo no Auto.
 */
async function pgWait(ctx, force) {
	showNavigate();
	if (isAuto() && !force) {
		if (ctx.resetLock) {
			return;	// Par voz + texto: a voz marca o ritmo e o texto é apagado depois
		}
		await waitAdvance(ctx, GAME.AUTO_TEXT_WAIT);	// Um clique encurta a espera
	} else {
		await waitAdvance(ctx, 0);
	}
	resetText();
}

/*
 * setText(ctx, raw)
 * O QUE FAZ: Comando setText: escreve o texto letra por letra na janela e entende as etiquetas:
 *      [pg] fim de página (espera o clique)   [r] pula linha   [ll] pausa curta   [pname] o nome do jogador (campo "Player name")
 *      [color:red]texto[/color]  muda a cor (red, green, yellow ou qualquer cor CSS)   [size:mid] ou [size:big]...[/size]  muda o tamanho
 *      Qualquer outra etiqueta é ignorada, como no jogo.
 * PARÂMETROS: raw = o texto como está no arquivo da cena.
 * DICA: Os efeitos automáticos olham o texto aqui (autoEffectsFromText), logo no começo. Clicar enquanto a letra ainda está aparecendo NÃO faz nada (é assim no jogo).
 */
async function setText(ctx, raw) {
	hideNavigate();
	autoEffectsFromText(ctx, raw);
	let message = byId('pnovel-message');
	let chars = Array.from(raw);
	let speed = parseInt(byId('textSpeed').value, 10);
	if (isNaN(speed) || speed < 0) {
		speed = GAME.TEXT_SPEED;
	}
	let color = false;
	let size = false;

	let append = function(text) {
		let span = document.createElement('span');
		span.textContent = text;
		if (color !== false) {
			span.className += " text_color_" + color;
			if (window.CSS && CSS.supports && CSS.supports("color", color)) {
				span.style.color = color;
			}
		}
		if (size !== false) {
			span.className += " text_size_" + size;
		}
		message.appendChild(span);
	};

	let i = 0;
	while (i < chars.length) {
		checkAbort(ctx);
		if (chars[i] === "[" && chars.indexOf("]", i) > i) {
			let end = chars.indexOf("]", i);
			let tag = chars.slice(i + 1, end).join("");
			i = end + 1;
			if (tag === "ll") {
				await delay(ctx, GAME.LL_WAIT);
			} else if (tag === "pname") {
				append(byId('playerName').value);
			} else if (tag.substring(0, 2) === "pg") {
				await pgWait(ctx, false);
			} else if (tag === "r") {
				message.appendChild(document.createElement('br'));
			} else if (tag.substring(0, 6) === "color:") {
				color = tag.substring(6);
			} else if (tag === "/color") {
				color = false;
			} else if (tag.substring(0, 5) === "size:") {
				size = tag.substring(5);
			} else if (tag === "/size") {
				size = false;
			}
			// Qualquer outra etiqueta é ignorada, como no jogo
			continue;
		}
		append(chars[i]);
		i++;
		await delay(ctx, speed);
	}
	showNavigate();
}

