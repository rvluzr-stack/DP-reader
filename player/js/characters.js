/* ============================================================================
 *  characters.js  -  OS PERSONAGENS
 * ----------------------------------------------------------------------------
 *  O QUE É: Tudo sobre os personagens na tela: onde ficam (esquerda / centro / direita), aparecer, sumir, deslizar, trocar de expressão,
 *      escurecer quem não está falando, pular, tremer e o zoom da câmera.
 *  O QUE VOCÊ PODE MUDAR AQUI: Os tempos (fade, deslizar), a margem lateral e o escurecimento ficam em settings.js (CHARA_FADE, CHARA_SLIDE, CHARA_MARGIN, DARK_LEVEL).
 *      A força do pulo e do zoom fica no css/screen.css (animações "effect-jump" e "zoom-...").
 *  NÃO MEXA: As contas de posição em charaLeft() são as do jogo original (a imagem do personagem tem 417 de largura mesmo na tela vertical de 320).
 *  TRABALHA JUNTO COM: commands.js (chama estas funções), effects.js (efeitos automáticos), stage.js (fade).
 * ============================================================================ */
//////////////////////////////////////////////////////////////////////
// Personagens (mesmas posições e comportamento do jogo original: pnovel.chara)
//////////////////////////////////////////////////////////////////////
/*
 * containerWidth(ctx)
 * O QUE FAZ: Largura da tela do jogo agora: 417 se horizontal, 320 se vertical.
 */
function containerWidth(ctx) {
	return ctx.cfg.posSide ? 417 : 320;
}

/*
 * charaLeft(ctx, chara, pos)
 * O QUE FAZ: Calcula a posição horizontal (em pixels) de um personagem: "left" = -margem, "right" = largura da tela - largura da imagem + margem,
 *      qualquer outra coisa = centralizado. São as mesmas contas do jogo original.
 * PARÂMETROS: pos = "left", "right" ou "center".
 */
function charaLeft(ctx, chara, pos) {
	let l = containerWidth(ctx);
	let c = chara.width || 417;
	let p = GAME.CHARA_MARGIN;
	switch (pos) {
		case "left": return -p;
		case "right": return l - c + p;
		default: return (l - c) / 2;
	}
}

/*
 * createChara(ctx, who, type, pos)
 * O QUE FAZ: Monta o personagem na tela: uma caixa com a imagem do corpo dentro. Começa INVISÍVEL e ESCURECIDO (o jogo só tira o escurecimento quando ele fala).
 *      Se o personagem já estava na tela, o antigo é removido.
 * PARÂMETROS: who = o personagem (de charaOf). type = qual expressão ("01", "02"...; vazio = a normal).
 */
function createChara(ctx, who, type, pos) {
	removeChara(ctx, who.id);
	let chara = who.chara;
	let file = chara.src.body;
	if (type && chara.src.parts && chara.src.parts.body && chara.src.parts.body.type[type]) {
		file = chara.src.parts.body.type[type].src;
	}
	let el = document.createElement('div');
	el.className = "chara";
	el.dataset.id = who.id;
	el.dataset.position = pos;
	el.style.width = (chara.width || 417) + "px";
	el.style.height = (chara.height || 320) + "px";
	el.style.display = "none";
	let body = document.createElement('img');
	body.className = "chara-body";
	body.src = charaUrl(chara, file);
	// Como a máscara do jogo: o personagem novo começa escurecido, até começar a falar
	body.style.filter = "brightness(" + GAME.DARK_LEVEL + ")";
	el.appendChild(body);
	byId('pnovel-fg').appendChild(el);
	ctx.chars.set(who.id, { el: el, body: body, key: who.key, chara: chara });
	return ctx.chars.get(who.id);
}

/*
 * removeChara(ctx, id)
 * O QUE FAZ: Tira o personagem da tela.
 */
function removeChara(ctx, id) {
	let c = ctx.chars.get(id);
	if (c) {
		if (c.el.parentElement) {
			c.el.parentElement.removeChild(c.el);
		}
		ctx.chars.delete(id);
	}
}

/*
 * showChara(ctx, value, opt)
 * O QUE FAZ: Comando ShowChara: faz o personagem aparecer aos poucos (fade de CHARA_FADE ms) na posição pedida (opt.pos; se não disser, "left" como no jogo).
 *      Também para qualquer animação H que estivesse rodando, e consulta os efeitos automáticos (humor da expressão).
 */
async function showChara(ctx, value, opt) {
	// O jogo não para a animação aqui, mas se o hideMV foi esquecido na cena,
	// o personagem ficaria escondido atrás da animação
	stopMovie();
	byId('animCanvas').style.visibility = "hidden";
	opt = Object.assign({ pos: "left", type: undefined }, opt);
	let who = charaOf(ctx, value);
	let c = createChara(ctx, who, opt.type, opt.pos);
	c.el.style.left = charaLeft(ctx, who.chara, opt.pos) + "px";
	c.el.style.display = "block";
	autoEffectsFromMood(ctx, who, opt.type);
	await fade(ctx, c.el, 0, 1, GAME.CHARA_FADE);
}

/*
 * changeCharaBody(ctx, value, opt)
 * O QUE FAZ: Comando changeCharaBody: troca a imagem do personagem (a expressão/pose). Só tem efeito se ele está visível. Consulta os efeitos automáticos.
 * PARÂMETROS: opt.type = o tipo do corpo no arquivo da cena (ex.: "02" = 130010002.png).
 */
async function changeCharaBody(ctx, value, opt) {
	let who = charaOf(ctx, value);
	let body = who.chara.src.parts.body.type[opt.type];
	if (!body) {
		throw new Error("Unknown body type " + opt.type + " for " + value);
	}
	let c = ctx.chars.get(who.id);
	if (c) {
		let url = charaUrl(who.chara, body.src);
		await ensureImage(ctx, url);
		c.body.src = url;
		autoEffectsFromMood(ctx, who, opt.type);
	}
}

/*
 * toggleDark(ctx, speakerKey)
 * O QUE FAZ: Quando alguém começa a falar: ele fica com o brilho normal e vai para a FRENTE; todos os outros escurecem (brilho DARK_LEVEL).
 *      Se quem fala é a narração (sem personagem), todos escurecem.
 * QUANDO RODA: A cada comando talk_char.
 * DICA: Também guarda quem está falando (ctx.speaker), usado pelos efeitos automáticos.
 */
function toggleDark(ctx, speakerKey) {
	ctx.speaker = speakerKey;	// Guardado para os efeitos automáticos (alvos "speaker" e "others")
	ctx.chars.forEach(function(c) {
		let speaking = c.key === speakerKey;
		c.body.style.filter = speaking ? "none" : "brightness(" + GAME.DARK_LEVEL + ")";
		c.el.style.zIndex = speaking ? "50" : "auto";
	});
}

/*
 * showCharaFrameIn(ctx, value, opt)
 * O QUE FAZ: Comando ShowCharaFrameIn: o personagem entra DESLIZANDO por um lado até a sua posição (CHARA_SLIDE ms).
 * PARÂMETROS: opt.from = de que lado entra ("left" ou "right"). opt.to = posição final.
 */
async function showCharaFrameIn(ctx, value, opt) {
	stopMovie();
	byId('animCanvas').style.visibility = "hidden";
	opt = Object.assign({ to: "left", from: "left", type: 0 }, opt);
	let who = charaOf(ctx, value);
	let c = createChara(ctx, who, opt.type, opt.to);
	c.el.style.left = (opt.from === "right") ? "100%" : "-100%";
	c.el.style.display = "block";
	await delay(ctx, 10);
	c.el.style.transition = "left " + GAME.CHARA_SLIDE + "ms ease";
	c.el.style.left = charaLeft(ctx, who.chara, opt.to) + "px";
	await delay(ctx, GAME.CHARA_SLIDE);
	c.el.style.transition = "none";
}

/*
 * hideCharaFrameOut(ctx, value, direction)
 * O QUE FAZ: Comando HideCharaFrameOut: o personagem sai DESLIZANDO para fora da tela e é removido.
 * PARÂMETROS: direction = "left" ou "right".
 */
async function hideCharaFrameOut(ctx, value, direction) {
	let who = charaOf(ctx, value);
	let c = ctx.chars.get(who.id);
	if (!c) {
		return;
	}
	c.el.style.transition = "left " + GAME.CHARA_SLIDE + "ms ease";
	c.el.style.left = (direction === "right") ? "100%" : "-100%";
	await delay(ctx, GAME.CHARA_SLIDE);
	removeChara(ctx, who.id);
}

/*
 * moveChara(ctx, value, pos)
 * O QUE FAZ: Comando moveChara: o personagem desliza da posição atual até "left", "center" ou "right".
 */
async function moveChara(ctx, value, pos) {
	let who = charaOf(ctx, value);
	let c = ctx.chars.get(who.id);
	if (!c) {
		return;
	}
	c.el.dataset.position = pos;
	c.el.style.transition = "left " + GAME.CHARA_SLIDE + "ms ease";
	c.el.style.left = charaLeft(ctx, who.chara, pos) + "px";
	await delay(ctx, GAME.CHARA_SLIDE);
	c.el.style.transition = "none";
}

/*
 * moveEffect(ctx, value, type)
 * O QUE FAZ: Comando moveEffect: faz o personagem pular ou tremer. Não espera acabar (o jogo também não esperava).
 * PARÂMETROS: type = "jump", "vibes" ou "vibe".
 */
function moveEffect(ctx, value, type) {
	let who = charaOf(ctx, value);
	moveEffectOnChar(ctx.chars.get(who.id), type);
}

/*
 * moveEffectOnChar(c, type)
 * O QUE FAZ: O efeito de verdade (usado pelo comando moveEffect e pelos efeitos automáticos):
 *      jump  = pulinho (animação "effect-jump" do css/screen.css, 0,2 s);
 *      vibes = treme rápido e de leve (±5 px, 10 passos de 30 ms);
 *      vibe  = balança devagar e mais largo (±15 px, 3 passos de 100 ms).
 * DICA: Para mudar a força do tremor, troque o "amount" (5 ou 15) e o "step" (30 ou 100) dentro da função.
 */
function moveEffectOnChar(c, type) {
	if (!c) {
		return;
	}
	let el = c.el;
	if (type === "jump") {
		el.classList.add("anime-effect-jump");
		setTimeout(function() { el.classList.remove("anime-effect-jump"); }, 220);
		return;
	}
	let start = parseFloat(el.style.left) || 0;
	let amount = 5, step = 30, path;
	if (type === "vibes") {
		path = [-1, 1, -1, 1, -1, 1, -1, 1, -1, 0].map(function(m) { return start + m * amount; });
	} else if (type === "vibe") {
		amount = 15; step = 100;
		path = [1, -1, 0].map(function(m) { return start + m * amount; });
	} else {
		return;
	}
	el.style.transition = "left " + step + "ms linear";
	path.forEach(function(x, i) {
		setTimeout(function() { el.style.left = x + "px"; }, i * step);
	});
	setTimeout(function() { el.style.transition = "none"; }, path.length * step + 20);
}

/*
 * zoomChara(ctx, direction)
 * O QUE FAZ: Comando zoomChara: aproxima a "câmera" (o palco) de um lado. Dura 0,2 s e o zoom FICA até resetZoomChara.
 * PARÂMETROS: direction = "center", "left" ou "right".
 */
async function zoomChara(ctx, direction) {
	if (direction !== "center" && direction !== "left" && direction !== "right") {
		return;
	}
	byId('pnovel-stage').classList.add("anime-zoom-" + direction);
	await delay(ctx, 200);
}

/*
 * resetZoomChara(ctx)
 * O QUE FAZ: Comando resetZoomChara: volta o zoom ao normal (0,2 s).
 */
async function resetZoomChara(ctx) {
	let stage = byId('pnovel-stage');
	let which = null;
	["center", "right", "left"].forEach(function(d) {
		if (stage.classList.contains("anime-zoom-" + d)) {
			which = d;
		}
		stage.classList.remove("anime-zoom-" + d);
	});
	if (!which) {
		return;
	}
	stage.classList.add("anime-reset-zoom-" + which);
	await delay(ctx, 200);
	stage.classList.remove("anime-reset-zoom-" + which);
}

