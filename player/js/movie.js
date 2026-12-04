/* ============================================================================
 *  movie.js  -  AS ANIMAÇÕES H (showMV)
 * ----------------------------------------------------------------------------
 *  O QUE É: As animações das cenas H são folhas de imagens (um "filme" com vários quadros lado a lado, guardado de lado). Este arquivo escolhe a velocidade, desenha um quadro
 *      de cada vez no canvas e corrige o quadro 15 quando a opção "Fix animation" está ligada.
 *  O QUE VOCÊ PODE MUDAR AQUI: A velocidade (tempo de cada quadro) fica em settings.js (FRAME_INTERVALS).
 *  NÃO MEXA: A fórmula de drawFrame e o "setTransform(0, -1, 1, 0, 0, 0)" (giram a folha 90 graus).
 *  TRABALHA JUNTO COM: settings.js (FRAME_INTERVALS), commands.js (showMV / hideMV), preload.js (a folha já vem carregada).
 * ============================================================================ */
//////////////////////////////////////////////////////////////////////
// Animações H (comando showMV)
//////////////////////////////////////////////////////////////////////
/*
 * playMovie(ctx, name, speedName)
 * O QUE FAZ: Comando showMV: acha a folha de animação da cena, escolhe o tempo de cada quadro pela tabela do modo escolhido (24fps / 16fps) e pela velocidade da cena
 *      (slow / normal / fast), e inicia a animação.
 * PARÂMETROS: name = nome da animação no arquivo (first1, first2...). speedName = "slow", "normal" ou "fast".
 */
async function playMovie(ctx, name, speedName) {
	let mode = byId('fpsMode').value;
	let anime = ctx.cfg.info && ctx.cfg.info.anime && ctx.cfg.info.anime[name];
	if (!anime || !anime[mode] || !anime[mode][0]) {
		console.warn("No animation sheet for " + name + " in mode " + mode);
		return;
	}
	let img = await ensureImage(ctx, sheetUrl(anime[mode][0]));
	if (!img) {
		console.warn("Could not load the animation sheet of " + name);
		return;
	}
	// Mesma lógica do jogo (playMovie no pnovel.js): a velocidade (slow / normal / fast) escolhe
	// o tempo entre os quadros (em ms) na tabela do modo de FPS.
	let interval = GAME.FRAME_INTERVALS[mode][speedName] || GAME.DEFAULT_FRAME_INTERVAL;
	byId('pnovel-bgimg').style.visibility = "hidden";	// O jogo também esconde o fundo quando a animação começa
	startMovie(img, interval);
}

/*
 * startMovie(img, interval)
 * O QUE FAZ: Começa a animação: prepara o canvas (tamanho do quadro, folha girada), desenha o primeiro quadro e passa a trocar de quadro a cada "interval" ms.
 *      O relógio corrige os atrasos, para 20 ms continuar sendo ~20 ms.
 * PARÂMETROS: img = a folha. interval = ms entre quadros.
 */
function startMovie(img, interval) {
	stopMovie();
	let hires = (img.height === 834);
	let m = {
		img: img,
		animWidth: img.height,
		animHeight: hires ? 640 : 320,
		timer: 0,
		current: 0
	};
	m.frames = Math.max(1, Math.round(img.width / m.animHeight));
	movie = m;

	let canvasAnim = byId('animCanvas');
	canvasAnim.width = m.animWidth;	// Mudar a largura também reinicia o canvas (apaga o desenho anterior)
	canvasAnim.height = m.animHeight;
	// Igual a girar -90 graus, só que exato (sem erro de arredondamento) e nunca acumula
	context2d.setTransform(0, -1, 1, 0, 0, 0);
	drawFrame(m, 0);
	canvasAnim.style.visibility = "visible";

	// Relógio que corrige o próprio atraso: 20 ms continuam sendo ~20 ms por quadro
	let due = performance.now() + interval;
	let tick = function() {
		if (movie !== m) {
			return;
		}
		m.current = (m.current + 1) % m.frames;
		drawFrame(m, m.current);
		due += interval;
		let now = performance.now();
		if (due < now - interval * 5) {
			due = now;	// A aba do navegador ficou em segundo plano: não acelera a animação para recuperar o tempo
		}
		m.timer = setTimeout(tick, Math.max(0, due - now));
	};
	m.timer = setTimeout(tick, interval);
}

/*
 * stopMovie()
 * O QUE FAZ: Para a animação (e desliga o relógio).
 */
function stopMovie() {
	if (movie) {
		clearTimeout(movie.timer);
		movie = null;
	}
}

/*
 * drawFrame(m, frame)
 * O QUE FAZ: Desenha um quadro da folha no canvas. Com "Fix animation" ligado, corrige um defeito das folhas do jogo: o quadro 15 perde a linha de cima, e
 *      os quadros seguintes são deslocados 1 pixel para compensar.
 */
function drawFrame(m, frame) {
	if (! byId("cbFixAnim").checked || frame < 15) {
		context2d.drawImage(m.img, -m.animHeight*(frame+1), 0);
	} else if (frame == 15) {
		// Desenha este quadro uma linha mais para baixo (falta a linha de cima nele)
		context2d.drawImage(m.img, m.animHeight*frame-1, 0, m.animHeight, m.animWidth, -m.animHeight-1, 0, m.animHeight, m.animWidth);
	} else {
		// Desloca 1 pixel para compensar a linha que falta no quadro 15
		context2d.drawImage(m.img, -m.animHeight*(frame+1)+1, 0);
	}
}


