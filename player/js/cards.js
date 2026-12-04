/* ============================================================================
 *  cards.js  -  A GALERIA DE CARTAS (aba "Cards")
 * ----------------------------------------------------------------------------
 *  O QUE É:  A aba "Cards" do player. Mostra uma grade com os ícones de todas as cartas; ao clicar
 *      em uma carta, abre a imagem de corpo inteiro (PNG com fundo transparente), a frase dela
 *      (com texto e voz), a descrição com nome e detalhes, e a lista das cenas H que ela tem
 *      (com botões para tocá-las).
 *  DE ONDE VÊM OS DADOS:
 *      - nomes / IDs das cartas ........ cards-list.js (ou o botão "Load CardID.xml" da aba)
 *      - frase, voz, descrição, detalhes . cards-data.js (VOCÊ preenche)
 *      - cenas que existem .............. scenes-list.js
 *      - imagens e voz ................. pastas indicadas em settings.js (CARD_...)
 *  O QUE VOCÊ PODE MUDAR AQUI: quase nada; as configurações ficam em settings.js e os textos em cards-data.js.
 *      Para mudar o visual, veja css/cards.css.
 *  NÃO MEXA: os nomes dos elementos (byId('cardsGrid') etc.): eles vêm do ScenePlayer.html.
 *  TRABALHA JUNTO COM: settings.js, cards-list.js, cards-data.js, scenes-list.js, voices.js (toca a voz),
 *      loader.js (toca a cena), css/cards.css.
 * ============================================================================ */

//////////////////////////////////////////////////////////////////////
// VARIÁVEIS DA GALERIA
//////////////////////////////////////////////////////////////////////

/*
 * cardsAll / cardsShown
 * cardsAll = todas as cartas conhecidas (lista completa). cardsShown = as que passaram pelos filtros e estão na grade agora.
 * Cada carta é {id, name, rarity, type, hasData, search}.
 */
var cardsAll = [];
var cardsShown = [];

/*
 * cardOpenId / cardStage / cardStagesFound / cardPhraseIndex / cardOpenToken
 * A carta aberta no painel da direita, qual versão (0 a 4) da imagem está sendo mostrada, quais versões existem,
 * qual frase está na tela (quando a carta tem várias) e um contador que evita que uma busca antiga
 * (de uma carta que você já fechou) atualize a tela errada.
 */
var cardOpenId = null;
var cardStage = 0;
var cardStagesFound = [];
var cardPhraseIndex = 0;
var cardOpenToken = 0;

/*
 * cardsVoiceOn
 * Liga/desliga a voz das frases na galeria (botão com o alto-falante). É independente da caixa "Voices" do player.
 */
var cardsVoiceOn = true;

/*
 * sceneIndex
 * "Índice" das cenas que existem, montado a partir de SCENE_FILES (scenes-list.js): {idDaCarta: {numeroDaCena: {a:true, h:true}}}.
 */
var sceneIndex = null;

/*
 * CARD_RARITIES / CARD_TYPES
 * As raridades (na ordem, da menor para a maior) e os tipos de carta. O 1º dígito do ID é o tipo (1 Beast, 2 God, 3 Demon)
 * e o 2º dígito é a raridade (0 = N, 1 = R, 2 = SR, 3 = SSR, 4 = LR, 5 = GR, 6 = SGR, 7 = SLR).
 */
var CARD_RARITIES = ["N", "R", "SR", "SSR", "LR", "GR", "SGR", "SLR"];
var CARD_TYPES = { "1": "Beast", "2": "God", "3": "Demon" };

//////////////////////////////////////////////////////////////////////
// MONTAR A LISTA DE CARTAS
//////////////////////////////////////////////////////////////////////

/*
 * cardDataOf(id)
 * O QUE FAZ: devolve o que VOCÊ escreveu em cards-data.js para esta carta (frase, descrição, detalhes) ou null se não há nada.
 */
function cardDataOf(id) {
	return (typeof CARDS_DATA !== "undefined" && CARDS_DATA[id]) || null;
}

/*
 * makeCard(id, label)
 * O QUE FAZ: cria o "registro" de uma carta a partir do ID e do texto do CardID.xml (ex.: "[SSR] Ancient Dragon").
 *      A raridade vem do que está entre colchetes (se não houver, é deduzida do 2º dígito do ID),
 *      o tipo vem do 1º dígito, e o nome pode ser trocado por um "name" escrito em cards-data.js.
 */
function makeCard(id, label) {
	let name = label || id;
	let rarity = null;
	let m = /^\[([A-Za-z]+)\]\s*(.*)$/.exec(name);
	if (m) {
		rarity = m[1].toUpperCase();
		name = m[2];
	}
	if (!rarity) {
		rarity = CARD_RARITIES[parseInt(id.charAt(1), 10)] || "?";
	}
	let data = cardDataOf(id);
	if (data && data.name) {
		name = data.name;
	}
	return {
		id: id,
		name: name,
		rarity: rarity,
		type: CARD_TYPES[id.charAt(0)] || "?",
		hasData: !!(data && (data.phrase || data.phrases || data.description || data.details)),
		search: (id + " " + name).toLowerCase()
	};
}

/*
 * setCardsFromPairs(pairs, source)
 * O QUE FAZ: define a lista de cartas da galeria a partir de pares ["ID", "[RARIDADE] Nome"] e atualiza a grade.
 * PARÂMETROS: pairs = a lista de pares. source = de onde veio ("file" = cards-list.js, "xml" = botão Load CardID.xml, "saved" = memória do navegador).
 * DICA: quando a lista vem de "xml", ela é guardada na memória do navegador (localStorage) para a próxima vez.
 */
function setCardsFromPairs(pairs, source) {
	let seen = {};
	cardsAll = [];
	pairs.forEach(function(p) {
		let id = String(p[0]).trim();
		if (id && !seen[id]) {
			seen[id] = true;
			cardsAll.push(makeCard(id, p[1]));
		}
	});
	if (source === "xml") {
		try {
			localStorage.setItem("drapro.cardlist", JSON.stringify(pairs));
		} catch (e) {
			// O navegador não deixou guardar (modo privado, por exemplo): tudo bem, só não lembra na próxima vez
		}
	}
	applyCardFilters();
}

//////////////////////////////////////////////////////////////////////
// IMAGENS
//////////////////////////////////////////////////////////////////////

/*
 * cardImgUrl(template, id, stage)
 * O QUE FAZ: monta o endereço de uma imagem trocando {id} e {stage} do modelo (ex.: "mypage/{id}{stage}.png")
 *      e colocando a pasta CARD_IMAGES_BASE na frente. Os modelos ficam em settings.js.
 */
function cardImgUrl(template, id, stage) {
	return CARD_IMAGES_BASE + "/" + template.replace(/\{id\}/g, id).replace(/\{stage\}/g, stage === undefined ? 0 : stage);
}

/*
 * setImageChain(img, urls, onAllFailed)
 * O QUE FAZ: coloca em uma imagem o primeiro endereço da lista; se ele não existir, tenta o seguinte, e assim por diante.
 *      Se nenhum existir, chama onAllFailed.
 * PARÂMETROS: img = o elemento <img>. urls = lista de endereços na ordem de preferência. onAllFailed = função (opcional).
 */
function setImageChain(img, urls, onAllFailed) {
	let i = 0;
	img.onerror = function() {
		i++;
		if (i < urls.length) {
			img.src = urls[i];
		} else {
			img.onerror = null;
			if (onAllFailed) {
				onAllFailed();
			}
		}
	};
	img.src = urls[0];
}

/*
 * probeImage(url)
 * O QUE FAZ: descobre se uma imagem existe. Devolve uma promessa que vale true (existe) ou false (não existe).
 */
function probeImage(url) {
	return new Promise(function(resolve) {
		let img = new Image();
		img.onload = function() { resolve(true); };
		img.onerror = function() { resolve(false); };
		img.src = url;
	});
}

//////////////////////////////////////////////////////////////////////
// FILTROS E GRADE
//////////////////////////////////////////////////////////////////////

/*
 * applyCardFilters()
 * O QUE FAZ: lê os filtros da tela (busca, tipo, raridade, só com cenas, só com dados, ordem), separa as cartas que passam e redesenha a grade.
 * QUANDO RODA: ao digitar na busca, mudar qualquer filtro, ou quando a lista de cartas muda.
 */
function applyCardFilters() {
	let text = byId("cardSearch").value.trim().toLowerCase();
	let type = byId("cardType").value;
	let rarity = byId("cardRarity").value;
	let onlyScenes = byId("cardOnlyScenes").checked;
	let onlyData = byId("cardOnlyData").checked;
	let sort = byId("cardSort").value;

	let list = cardsAll.filter(function(c) {
		if (text && c.search.indexOf(text) < 0) { return false; }
		if (type && c.type !== type) { return false; }
		if (rarity && c.rarity !== rarity) { return false; }
		if (onlyData && !c.hasData) { return false; }
		if (onlyScenes) {
			let s = scenesOf(c.id);
			if (s !== null && s.length === 0) { return false; }
		}
		return true;
	});
	list.sort(function(a, b) {
		if (sort === "name") {
			return a.name.localeCompare(b.name);
		}
		if (sort === "rarity") {
			return (CARD_RARITIES.indexOf(b.rarity) - CARD_RARITIES.indexOf(a.rarity)) || (parseInt(a.id, 10) - parseInt(b.id, 10));
		}
		return parseInt(a.id, 10) - parseInt(b.id, 10);
	});
	cardsShown = list;
	renderCardGrid();
}

/*
 * renderCardGrid()
 * O QUE FAZ: desenha a grade de ícones com as cartas de cardsShown. Cada ícone carrega só quando chega perto da tela (loading="lazy"),
 *      para a página não ficar pesada com mais de mil imagens. Se o ícone não existe, tenta a imagem seguinte de CARD_ICON_SOURCES
 *      e, no fim, mostra só o número do ID.
 */
function renderCardGrid() {
	let grid = byId("cardsGrid");
	grid.innerHTML = "";
	byId("cardsCount").textContent = cardsShown.length + " / " + cardsAll.length + " cards";
	if (cardsAll.length === 0) {
		let msg = document.createElement("div");
		msg.className = "cards-empty";
		msg.textContent = "No card list yet. Press \"Load CardID.xml\" (above), or fill player/js/cards-list.js.";
		grid.appendChild(msg);
		return;
	}
	let hasSceneList = sceneListKnown();
	let frag = document.createDocumentFragment();
	cardsShown.forEach(function(c) {
		let b = document.createElement("button");
		b.type = "button";
		b.className = "card-item" + (c.id === cardOpenId ? " selected" : "");
		b.dataset.id = c.id;
		b.title = c.name + " (" + c.id + ")";
		let img = document.createElement("img");
		img.alt = "";
		img.loading = "lazy";
		img.decoding = "async";
		setImageChain(img, CARD_ICON_SOURCES.map(function(t) { return cardImgUrl(t, c.id, 0); }), function() {
			b.classList.add("no-icon");
		});
		b.appendChild(img);
		let rar = document.createElement("span");
		rar.className = "ci-rar r-" + c.rarity;
		rar.textContent = c.rarity;
		b.appendChild(rar);
		if (hasSceneList) {
			let s = scenesOf(c.id);
			if (s && s.length > 0) {
				let dot = document.createElement("span");
				dot.className = "ci-scene";
				dot.title = "Has scenes";
				b.appendChild(dot);
			}
		}
		let name = document.createElement("span");
		name.className = "ci-name";
		name.textContent = c.name;
		b.appendChild(name);
		frag.appendChild(b);
	});
	grid.appendChild(frag);
}

//////////////////////////////////////////////////////////////////////
// A CARTA ABERTA (painel da direita)
//////////////////////////////////////////////////////////////////////

/*
 * openCard(id)
 * O QUE FAZ: abre uma carta no painel: nome, tipo, raridade, descrição, detalhes, cenas, imagem de corpo inteiro (descobrindo antes
 *      quais versões 0 a 4 existem) e a frase. Se CARD_AUTOPLAY_VOICE estiver ligado, a voz da frase toca na hora (como no jogo).
 * PARÂMETROS: id = o ID da carta (ex.: "1300100").
 * QUANDO RODA: ao clicar em um ícone, nas setas Prev / Next e nas teclas ← →.
 */
function openCard(id) {
	let card = cardsAll.find(function(c) { return c.id === id; });
	if (!card) {
		return;
	}
	cardOpenId = id;
	cardPhraseIndex = 0;
	let token = ++cardOpenToken;
	byId("cardDetail").classList.add("open");
	byId("cardEmpty").style.display = "none";
	byId("cardView").style.display = "block";
	let items = byId("cardsGrid").querySelectorAll(".card-item.selected");
	for (let i = 0; i < items.length; i++) {
		items[i].classList.remove("selected");
	}
	let current = byId("cardsGrid").querySelector('.card-item[data-id="' + id + '"]');
	if (current) {
		current.classList.add("selected");
	}
	renderCardInfo(card);
	renderCardScenes(card);
	byId("cardBody").style.visibility = "hidden";
	detectCardStages(card, token);
	showCardPhrase(card, CARD_AUTOPLAY_VOICE);
}

/*
 * closeCard()
 * O QUE FAZ: fecha o painel da carta (no celular ele ocupa a tela toda) e para a voz.
 */
function closeCard() {
	byId("cardDetail").classList.remove("open");
	removeAllAudio();
}

/*
 * renderCardInfo(card)
 * O QUE FAZ: escreve o nome, os "chips" (raridade, tipo, ID), a descrição e a tabela de detalhes da carta.
 *      Os textos vêm de cards-data.js; o que não estiver preenchido fica em cinza explicando como preencher.
 */
function renderCardInfo(card) {
	let data = cardDataOf(card.id);
	byId("cardName").textContent = card.name;
	let chips = byId("cardChips");
	chips.innerHTML = "";
	[["r-" + card.rarity, card.rarity], ["t-" + card.type, card.type], ["id", card.id]].forEach(function(c) {
		let span = document.createElement("span");
		span.className = "chip " + c[0];
		span.textContent = c[1];
		chips.appendChild(span);
	});
	let desc = byId("cardDesc");
	if (data && data.description) {
		desc.textContent = data.description;
		desc.classList.remove("empty");
	} else {
		desc.textContent = "(no description yet: fill it in player/js/cards-data.js)";
		desc.classList.add("empty");
	}
	let table = byId("cardDetails");
	table.innerHTML = "";
	let details = (data && data.details) || {};
	Object.keys(details).forEach(function(key) {
		let tr = document.createElement("tr");
		let th = document.createElement("th");
		th.textContent = key;
		let td = document.createElement("td");
		td.textContent = details[key];
		tr.appendChild(th);
		tr.appendChild(td);
		table.appendChild(tr);
	});
}

/*
 * detectCardStages(card, token)
 * O QUE FAZ: descobre quais versões (0 a 4, CARD_STAGES) da imagem de corpo inteiro existem para a carta, escolhe
 *      CARD_DEFAULT_STAGE (ou a primeira que existir) e mostra. Se uma carta mais nova foi aberta enquanto isto
 *      procurava, o resultado antigo é descartado (token).
 */
async function detectCardStages(card, token) {
	let found = [];
	await Promise.all(CARD_STAGES.map(async function(s) {
		let urls = CARD_BODY_SOURCES.map(function(t) { return cardImgUrl(t, card.id, s); });
		for (let i = 0; i < urls.length; i++) {
			if (await probeImage(urls[i])) {
				found.push(s);
				return;
			}
		}
	}));
	if (token !== cardOpenToken) {
		return;
	}
	found.sort(function(a, b) { return a - b; });
	cardStagesFound = found;
	let stage = found.indexOf(CARD_DEFAULT_STAGE) >= 0 ? CARD_DEFAULT_STAGE : (found.length ? found[0] : CARD_DEFAULT_STAGE);
	setCardStage(stage);
}

/*
 * setCardStage(stage)
 * O QUE FAZ: mostra a versão pedida da imagem (por exemplo 0 = normal, 1 = evoluída...), marca o botão dela e,
 *      se não existe nenhuma imagem, mostra o aviso "no image found".
 */
function setCardStage(stage) {
	cardStage = stage;
	let box = byId("cardStages");
	box.innerHTML = "";
	cardStagesFound.forEach(function(s) {
		let b = document.createElement("button");
		b.type = "button";
		b.className = "chip stage" + (s === stage ? " active" : "");
		b.textContent = String(s);
		b.title = "Version " + s;
		b.onclick = function() { setCardStage(s); };
		box.appendChild(b);
	});
	let img = byId("cardBody");
	let missing = byId("cardBodyMissing");
	if (cardStagesFound.length === 0) {
		img.style.visibility = "hidden";
		missing.style.display = "block";
		return;
	}
	missing.style.display = "none";
	img.style.visibility = "visible";
	setImageChain(img, CARD_BODY_SOURCES.map(function(t) { return cardImgUrl(t, cardOpenId, stage); }), function() {
		img.style.visibility = "hidden";
		missing.style.display = "block";
	});
}

//////////////////////////////////////////////////////////////////////
// FRASE E VOZ
//////////////////////////////////////////////////////////////////////

/*
 * phrasesOf(card)
 * O QUE FAZ: devolve a lista de frases da carta: as de "phrases" ou a única "phrase" de cards-data.js.
 *      Se a carta não tem nada escrito, devolve uma frase vazia (a voz padrão ainda toca; só falta o texto).
 */
function phrasesOf(card) {
	let data = cardDataOf(card.id);
	if (data && data.phrases && data.phrases.length) {
		return data.phrases;
	}
	if (data && data.phrase) {
		return [data.phrase];
	}
	return [{ text: "" }];
}

/*
 * voiceOf(card, phrase, index)
 * O QUE FAZ: acha o arquivo de voz de uma frase (caminho relativo à pasta das vozes, sem a extensão).
 *      Se a frase tem "voice", usa: só o nome ("1300100_f01_3") ou com pasta ("1300100/1300100_f01_3").
 *      Se não tem, usa CARD_VOICE_TEMPLATE (settings.js) com o número da frase (1, 2, 3...).
 */
function voiceOf(card, phrase, index) {
	let v = phrase.voice;
	if (!v) {
		return CARD_VOICE_TEMPLATE.replace(/\{id\}/g, card.id).replace(/\{n\}/g, index + 1);
	}
	return v.indexOf("/") >= 0 ? v : card.id + "/" + v;
}

/*
 * showCardPhrase(card, play)
 * O QUE FAZ: mostra a frase atual (texto + "2/5" quando há várias) e, se play for true, toca a voz dela.
 */
function showCardPhrase(card, play) {
	let list = phrasesOf(card);
	let index = cardPhraseIndex % list.length;
	let phrase = list[index];
	let text = byId("cardPhraseText");
	if (phrase.text) {
		text.textContent = phrase.text;
		text.classList.remove("empty");
	} else {
		text.textContent = "(phrase text not filled in yet: player/js/cards-data.js)";
		text.classList.add("empty");
	}
	byId("cardPhraseCount").textContent = list.length > 1 ? (index + 1) + " / " + list.length : "";
	if (play) {
		playCardVoice(voiceOf(card, phrase, index));
	}
}

/*
 * nextCardPhrase()
 * O QUE FAZ: passa para a PRÓXIMA frase da carta e toca (volta à primeira depois da última). Se a carta tem uma frase só, repete ela.
 * QUANDO RODA: ao clicar na imagem da carta.
 */
function nextCardPhrase() {
	let card = cardsAll.find(function(c) { return c.id === cardOpenId; });
	if (!card) {
		return;
	}
	cardPhraseIndex++;
	showCardPhrase(card, true);
}

/*
 * replayCardPhrase()
 * O QUE FAZ: toca de novo a frase que está na tela (botão ▶).
 */
function replayCardPhrase() {
	let card = cardsAll.find(function(c) { return c.id === cardOpenId; });
	if (card) {
		showCardPhrase(card, true);
	}
}

/*
 * playCardVoice(path)
 * O QUE FAZ: toca um arquivo de voz (path relativo à pasta das vozes, sem extensão) usando o mesmo mecanismo das cenas (voices.js).
 *      Só toca se o alto-falante da galeria estiver ligado.
 */
function playCardVoice(path) {
	removeAllAudio();
	if (cardsVoiceOn) {
		createVoice(path);
	}
}

/*
 * toggleCardsVoice()
 * O QUE FAZ: liga/desliga a voz da galeria e troca o ícone do botão (🔊 / 🔇). Ao desligar, para a voz que estiver tocando.
 */
function toggleCardsVoice() {
	cardsVoiceOn = !cardsVoiceOn;
	byId("cardMuteBtn").textContent = cardsVoiceOn ? "\uD83D\uDD0A" : "\uD83D\uDD07";
	if (!cardsVoiceOn) {
		removeAllAudio();
	}
}

//////////////////////////////////////////////////////////////////////
// CENAS DA CARTA
//////////////////////////////////////////////////////////////////////

/*
 * sceneListKnown()
 * O QUE FAZ: responde true se você gerou a lista scenes-list.js (se estiver vazia, o player não sabe quais cenas existem).
 */
function sceneListKnown() {
	return typeof SCENE_FILES !== "undefined" && SCENE_FILES.length > 0;
}

/*
 * buildSceneIndex()
 * O QUE FAZ: transforma a lista de nomes de scenes-list.js (ex.: "pnovel.config_1300100_2_h") em um índice por carta e número de cena.
 */
function buildSceneIndex() {
	sceneIndex = {};
	if (typeof SCENE_FILES === "undefined") {
		return;
	}
	SCENE_FILES.forEach(function(name) {
		let m = /^(?:pnovel\.config_)?(\d+)_(\d+)_([ah])(?:\.js)?$/.exec(name);
		if (!m) {
			return;
		}
		let card = sceneIndex[m[1]] || (sceneIndex[m[1]] = {});
		let scene = card[m[2]] || (card[m[2]] = { a: false, h: false });
		scene[m[3]] = true;
	});
}

/*
 * scenesOf(id)
 * O QUE FAZ: devolve a lista de cenas que a carta tem: [{n: 1, a: true, h: true}, ...]. Devolve uma lista vazia se a carta não tem
 *      nenhuma e null se a lista scenes-list.js não foi gerada (aí não dá para saber).
 */
function scenesOf(id) {
	if (!sceneListKnown()) {
		return null;
	}
	if (!sceneIndex) {
		buildSceneIndex();
	}
	let card = sceneIndex[id];
	if (!card) {
		return [];
	}
	return Object.keys(card).map(Number).sort(function(a, b) { return a - b; }).map(function(n) {
		return { n: n, a: card[n].a, h: card[n].h };
	});
}

/*
 * renderCardScenes(card)
 * O QUE FAZ: escreve os botões das cenas da carta. Com a lista gerada, só aparecem as cenas que existem (e a legenda mostra se têm
 *      a parte "a" vertical e a parte "h" horizontal). Sem a lista, aparecem os botões Scene 1, 2 e 3 com um aviso.
 */
function renderCardScenes(card) {
	let box = byId("cardScenes");
	box.innerHTML = "";
	let list = scenesOf(card.id);
	let note = document.createElement("div");
	note.className = "cd-note";
	if (list === null) {
		list = [{ n: 1 }, { n: 2 }, { n: 3 }];
		note.textContent = "Scene list not generated (player/js/scenes-list.js): all buttons are shown.";
	} else if (list.length === 0) {
		note.textContent = "No scenes found for this card.";
	}
	list.forEach(function(s) {
		let b = document.createElement("button");
		b.type = "button";
		b.className = "btn primary";
		let parts = [];
		if (s.a) { parts.push("a"); }
		if (s.h) { parts.push("h"); }
		b.textContent = "Scene " + s.n + (parts.length ? " (" + parts.join("+") + ")" : "");
		b.onclick = function() { playCardScene(card.id, s.n); };
		box.appendChild(b);
	});
	if (note.textContent) {
		box.appendChild(note);
	}
}

/*
 * playCardScene(id, n)
 * O QUE FAZ: vai para a aba Player, preenche o Card ID e toca a cena n da carta (a parte "a" e depois a "h", como os botões Scene do painel).
 */
function playCardScene(id, n) {
	showView("player");
	byId("inputCardId").value = id;
	loadStoryById(n, "a");
}

//////////////////////////////////////////////////////////////////////
// ABAS, NAVEGAÇÃO E FERRAMENTAS
//////////////////////////////////////////////////////////////////////

/*
 * showView(name)
 * O QUE FAZ: troca entre as abas "player" e "cards". Ao ir para Cards, a cena que estiver tocando é parada; ao voltar ao Player,
 *      a voz da galeria é parada e a tela do jogo é reajustada ao tamanho da janela.
 */
function showView(name) {
	let cards = name === "cards";
	byId("viewPlayer").classList.toggle("view-hidden", cards);
	byId("viewCards").classList.toggle("view-hidden", !cards);
	byId("tabPlayer").classList.toggle("active", !cards);
	byId("tabCards").classList.toggle("active", cards);
	if (cards) {
		if (currentCtx) {
			stopScene();
		}
	} else {
		removeAllAudio();
		fitScreen();
	}
}

/*
 * cardNav(dir)
 * O QUE FAZ: abre a carta anterior (-1) ou a seguinte (+1) da lista que está na grade (respeitando os filtros).
 */
function cardNav(dir) {
	let index = cardsShown.findIndex(function(c) { return c.id === cardOpenId; });
	if (index < 0) {
		return;
	}
	let next = cardsShown[index + dir];
	if (next) {
		openCard(next.id);
		let item = byId("cardsGrid").querySelector('.card-item[data-id="' + next.id + '"]');
		if (item && item.scrollIntoView) {
			item.scrollIntoView({ block: "nearest" });
		}
	}
}

/*
 * copyText(text)
 * O QUE FAZ: copia um texto para a área de transferência (Ctrl+V depois). Usa o jeito moderno e, se o navegador não deixar, um jeito antigo.
 */
function copyText(text) {
	if (navigator.clipboard && navigator.clipboard.writeText) {
		navigator.clipboard.writeText(text).catch(function() { copyTextOld(text); });
	} else {
		copyTextOld(text);
	}
}

function copyTextOld(text) {
	let area = document.createElement("textarea");
	area.value = text;
	area.style.position = "fixed";
	area.style.opacity = "0";
	document.body.appendChild(area);
	area.select();
	try {
		document.execCommand("copy");
	} catch (e) {
		// Sem permissão para copiar
	}
	document.body.removeChild(area);
}

/*
 * copyCardTemplate()
 * O QUE FAZ: copia, pronto para colar no cards-data.js, o "molde" da carta aberta (já com o ID e o nome preenchidos).
 *      Assim você só completa a frase, a descrição e os detalhes.
 */
function copyCardTemplate() {
	let card = cardsAll.find(function(c) { return c.id === cardOpenId; });
	if (!card) {
		return;
	}
	let text = '\t"' + card.id + '": {\n' +
		'\t\tname: ' + JSON.stringify(card.name) + ',\n' +
		'\t\tphrase: { text: "", voice: "' + card.id + '_f01_1" },\n' +
		'\t\tdescription: "",\n' +
		'\t\tdetails: { }\n' +
		'\t},\n';
	copyText(text);
	let b = byId("cardCopyBtn");
	b.textContent = "Copied!";
	setTimeout(function() { b.textContent = "Copy data template"; }, 1200);
}

/*
 * cardsInit()
 * O QUE FAZ: prepara a galeria quando a página abre: preenche o menu de raridades, escolhe a lista de cartas (cards-list.js; se estiver
 *      vazia, a que foi guardada na memória do navegador na última vez que você usou o botão Load CardID.xml), esconde o filtro
 *      "Only cards with scenes" se a lista de cenas não existe, e liga o clique na grade e as teclas ← → Esc.
 */
function cardsInit() {
	let rarity = byId("cardRarity");
	CARD_RARITIES.forEach(function(r) {
		let o = document.createElement("option");
		o.value = r;
		o.textContent = r;
		rarity.appendChild(o);
	});
	let pairs = (typeof CARDS_LIST !== "undefined") ? CARDS_LIST : [];
	let source = "file";
	if (pairs.length === 0) {
		try {
			let saved = localStorage.getItem("drapro.cardlist");
			if (saved) {
				pairs = JSON.parse(saved);
				source = "saved";
			}
		} catch (e) {
			pairs = [];
		}
	}
	byId("cardOnlyScenesLabel").style.display = sceneListKnown() ? "" : "none";
	setCardsFromPairs(pairs, source);

	byId("cardsGrid").addEventListener("click", function(e) {
		let item = e.target.closest(".card-item");
		if (item) {
			openCard(item.dataset.id);
		}
	});
	document.addEventListener("keydown", function(e) {
		if (byId("viewCards").classList.contains("view-hidden")) {
			return;
		}
		let tag = document.activeElement ? document.activeElement.tagName : "";
		if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") {
			return;
		}
		if (e.key === "ArrowLeft") { cardNav(-1); }
		else if (e.key === "ArrowRight") { cardNav(1); }
		else if (e.key === "Escape") { closeCard(); }
	});
}
