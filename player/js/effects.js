/* ============================================================================
 *  effects.js  -  O MOTOR DOS EFEITOS AUTOMÁTICOS  (recurso NOVO, o jogo original não tinha)
 * ----------------------------------------------------------------------------
 *  O QUE É: Olha o texto que vai aparecer e a expressão dos personagens e, seguindo as regras do effects-rules.js, dispara efeitos que já existem:
 *      shakeBG, jump, vibe e vibes.
 *  O QUE VOCÊ PODE MUDAR AQUI: NÃO é aqui que você muda quando os efeitos acontecem: para isso edite player/js/effects-rules.js. Este arquivo só precisa mudar se você quiser inventar um tipo de regra ou de efeito NOVO.
 *  TRABALHA JUNTO COM: effects-rules.js (as regras), text.js (chama autoEffectsFromText), characters.js (chama autoEffectsFromMood), stage.js (shakeBG).
 * ============================================================================ */

//////////////////////////////////////////////////////////////////////
// Efeitos automáticos (NOVO, o jogo original não tinha)
// As regras estão no effects-rules.js. Elas olham o texto e a expressão dos personagens
// e disparam efeitos que já existem: shakeBG, jump, vibe, vibes.
//////////////////////////////////////////////////////////////////////
/*
 * autoEffectsOn()
 * O QUE FAZ: Responde true se os efeitos automáticos estão ligados: a caixa "Auto effects" da página E EFFECT_RULES.enabled precisam estar ligados.
 */
function autoEffectsOn() {
	return typeof EFFECT_RULES !== "undefined" && EFFECT_RULES.enabled !== false && byId('cbAutoEffects').checked;
}

/*
 * plainText(raw)
 * O QUE FAZ: Devolve o texto sem as etiquetas [pg], [r], [color:...] etc. e sem espaços repetidos. As regras olham este texto "limpo".
 */
function plainText(raw) {
	return raw.replace(/\[[^\]]*\]/g, "").replace(/\s+/g, " ").trim();
}

/*
 * capsAmount(text)
 * O QUE FAZ: Conta quantas letras do texto têm maiúscula/minúscula (japonês não tem, então não conta) e quantas delas estão em MAIÚSCULA.
 *      Devolve {letters, upper}.
 */
function capsAmount(text) {
	let letters = 0, upper = 0;
	for (let ch of text) {
		if (ch.toLowerCase() !== ch.toUpperCase()) {
			letters++;
			if (ch === ch.toUpperCase()) {
				upper++;
			}
		}
	}
	return { letters: letters, upper: upper };
}

/*
 * autoEffectsFromText(ctx, raw)
 * O QUE FAZ: Quando um texto começa a aparecer: aplica a regra 1 (maiúsculas) e a regra 3 (palavras) do effects-rules.js.
 * QUANDO RODA: No começo de setText() (text.js).
 */
function autoEffectsFromText(ctx, raw) {
	if (!autoEffectsOn()) {
		return;
	}
	let rules = EFFECT_RULES;
	let text = plainText(raw);
	if (rules.caps && rules.caps.enabled !== false) {
		let c = capsAmount(text);
		let minLetters = rules.caps.minLetters || 4;
		let minRatio = rules.caps.minRatio || 0.8;
		if (c.letters >= minLetters && c.upper / c.letters >= minRatio) {
			runEffectList(ctx, rules.caps.effects, "caps", null);
		}
	}
	let keywords = rules.keywords || [];
	for (let i = 0; i < keywords.length; i++) {
		let k = keywords[i];
		if (k.pattern) {
			k.pattern.lastIndex = 0;
			if (k.pattern.test(text)) {
				runEffectList(ctx, k.effects, "keyword" + i, null);
			}
		}
	}
}

/*
 * autoEffectsFromMood(ctx, who, typeKey)
 * O QUE FAZ: Quando um personagem aparece ou troca de corpo/expressão: procura o "humor" desse tipo na tabela "moods" do effects-rules.js e, se o humor
 *      MUDOU para um que tem efeitos (moodEffects), dispara-os uma vez.
 * PARÂMETROS: who = o personagem. typeKey = o tipo do corpo ("02"...; vazio = "default").
 * QUANDO RODA: Em ShowChara e changeCharaBody (characters.js).
 */
function autoEffectsFromMood(ctx, who, typeKey) {
	if (!autoEffectsOn()) {
		return;
	}
	let table = EFFECT_RULES.moods && EFFECT_RULES.moods[who.id];
	let mood = (table && table[typeKey === undefined ? "default" : String(typeKey)]) || "neutral";
	let c = ctx.chars.get(who.id);
	if (!c) {
		return;
	}
	let previous = c.mood;
	c.mood = mood;
	if (mood === previous) {
		return;	// Só dispara quando o humor MUDA
	}
	let list = EFFECT_RULES.moodEffects && EFFECT_RULES.moodEffects[mood];
	if (list) {
		runEffectList(ctx, list, "mood:" + who.id + ":" + mood, who.id);
	}
}

/*
 * runEffectList(ctx, list, ruleKey, selfId)
 * O QUE FAZ: Dispara uma lista de efeitos, mas só se a MESMA regra não disparou há menos de "cooldown" ms (assim não repete sem parar).
 * PARÂMETROS: list = os efeitos. ruleKey = o nome da regra (para controlar o tempo). selfId = o personagem do humor (para target "self").
 */
function runEffectList(ctx, list, ruleKey, selfId) {
	if (!list) {
		return;
	}
	let now = performance.now();
	let cooldown = EFFECT_RULES.cooldown !== undefined ? EFFECT_RULES.cooldown : 1200;
	ctx.effectTimes = ctx.effectTimes || {};
	if (ctx.effectTimes[ruleKey] !== undefined && now - ctx.effectTimes[ruleKey] < cooldown) {
		return;
	}
	ctx.effectTimes[ruleKey] = now;
	list.forEach(function(e) { applyEffect(ctx, e, selfId); });
}

/*
 * applyEffect(ctx, e, selfId)
 * O QUE FAZ: Executa UM efeito: "shakeBG" balança o fundo (se já não estiver balançando); "jump", "vibe" e "vibes" são aplicados aos personagens escolhidos pelo "target".
 *      Um nome de efeito desconhecido gera um aviso no Console.
 * DICA: Para inventar um efeito novo (ex.: "flash"), acrescente um "else if" aqui e escreva a função do efeito.
 */
function applyEffect(ctx, e, selfId) {
	if (e.effect === "shakeBG") {
		if (!ctx.shaking) {
			shakeBG(ctx).catch(function() {});	// Não espera terminar (roda ao mesmo tempo que a cena)
		}
	} else if (e.effect === "jump" || e.effect === "vibe" || e.effect === "vibes") {
		targetChars(ctx, e.target || "all", selfId).forEach(function(c) { moveEffectOnChar(c, e.effect); });
	} else {
		console.warn("Unknown effect in effects-rules.js:", e.effect);
	}
}

/*
 * targetChars(ctx, target, selfId)
 * O QUE FAZ: Escolhe QUEM sofre o efeito: "all" (todos os que estão na tela), "self" (o do humor), "speaker" (quem fala) ou "others" (todos menos quem fala).
 */
function targetChars(ctx, target, selfId) {
	let list = [];
	ctx.chars.forEach(function(c, id) {
		let isSpeaker = c.key === ctx.speaker;
		if (target === "all" || (target === "self" && id === selfId) || (target === "speaker" && isSpeaker) || (target === "others" && !isSpeaker)) {
			list.push(c);
		}
	});
	return list;
}
