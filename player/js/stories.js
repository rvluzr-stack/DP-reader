/* ============================================================================
 *  stories.js  -  O PAINEL "STORIES"
 * ----------------------------------------------------------------------------
 *  O QUE É: Cuida do painel Stories do ScenePlayer.html: separa os arquivos da lista (stories-list.js) em categorias, ordena na ordem de leitura,
 *      filtra pelo texto digitado, e tem os botões Prev / Play / Next e a opção "Play the next file automatically".
 *  O QUE VOCÊ PODE MUDAR AQUI: STORY_CATEGORIES (os nomes das categorias, em inglês, e a ordem do menu) e storyCategory() (a regra que decide em qual categoria cada arquivo entra).
 *  NÃO MEXA: Mudar uma categoria sem mudar as duas listas (STORY_CATEGORIES e storyCategory) deixa o menu incompleto.
 *  TRABALHA JUNTO COM: stories-list.js (a lista), loader.js (loadConfigFile), runner.js (passar ao próximo arquivo).
 * ============================================================================ */
// ---------------- Navegador de histórias (arquivos da pasta dest\mainStory) ----------------

/*
 * STORY_CATEGORIES  (as categorias do menu)
 * Cada item é ["código interno", "texto que aparece no menu"]. A ordem aqui é a ordem do menu.
 * Para ADICIONAR uma categoria: acrescente uma linha aqui e uma regra em storyCategory().
 */
var STORY_CATEGORIES = [
	["main", "Main story"], ["loop", "Loop stories"], ["card", "Card stories"], ["area", "Area stories"],
	["event_r", "Events (r_)"], ["event_blaclo", "Events (blaclo_)"], ["event_m", "Events (m_ / month_)"],
	["event_other", "Other events (joint, subdue, valentine...)"]
];

/*
 * storyCategory(n)
 * O QUE FAZ: Diz em qual categoria cai o arquivo de nome "n":
 *      main_37 -> main | 1001_loop1_2 -> loop | 103_1 -> card | area... -> area | r_... -> event_r | blaclo_... -> event_blaclo | m_... ou month_... -> event_m | o resto -> event_other.
 * PARÂMETROS: n = nome do arquivo sem ".js".
 */
function storyCategory(n) {
	if (/^main_\d+$/.test(n)) { return "main"; }
	if (/^\d{4}_loop\d_\d$/.test(n)) { return "loop"; }
	if (/^\d+_\d+$/.test(n)) { return "card"; }
	if (n.indexOf("area") === 0) { return "area"; }
	if (n.indexOf("r_") === 0) { return "event_r"; }
	if (n.indexOf("blaclo_") === 0) { return "event_blaclo"; }
	if (n.indexOf("m_") === 0 || n.indexOf("month_") === 0) { return "event_m"; }
	return "event_other";
}

/*
 * storyKey(n)
 * O QUE FAZ: Cria a "chave de ordenação" que coloca os arquivos na ordem de leitura: o _op (abertura) vem primeiro, depois _1, _2, ... e o _ed (final) por último.
 *      Os números são comparados como números (main_9 vem antes de main_10).
 */
function storyKey(n) {
	return n.replace(/_op$/, "_0").replace(/_ed$/, "_99999");
}

/*
 * storyByCategory  (os arquivos de cada categoria, já ordenados)
 * Preenchido por buildStoryBrowser().
 */
var storyByCategory = {};

/*
 * buildStoryBrowser()
 * O QUE FAZ: Monta o painel: distribui todos os nomes de STORY_FILES nas categorias, ordena cada uma e escreve o menu de categorias com a contagem
 *      (ex.: "Main story (133)").
 * QUANDO RODA: Uma vez, na abertura da página (init).
 */
function buildStoryBrowser() {
	STORY_CATEGORIES.forEach(function(c) { storyByCategory[c[0]] = []; });
	STORY_FILES.forEach(function(n) { storyByCategory[storyCategory(n)].push(n); });
	let select = byId('storyCategory');
	STORY_CATEGORIES.forEach(function(c) {
		storyByCategory[c[0]].sort(function(a, b) { return storyKey(a).localeCompare(storyKey(b), undefined, { numeric: true }); });
		let opt = document.createElement('option');
		opt.value = c[0];
		opt.textContent = c[1] + " (" + storyByCategory[c[0]].length + ")";
		select.appendChild(opt);
	});
	fillStoryFiles();
}

/*
 * onStoryCategory()
 * O QUE FAZ: Quando você troca a categoria no menu: limpa o filtro de texto e mostra os arquivos da nova categoria.
 */
function onStoryCategory() {
	byId('storyFilter').value = "";
	fillStoryFiles();
}

/*
 * fillStoryFiles(selectName)
 * O QUE FAZ: Escreve a lista de arquivos do segundo menu: os da categoria escolhida que contêm o texto do filtro (sem diferenciar maiúsculas).
 * PARÂMETROS: selectName = (opcional) o arquivo que deve ficar selecionado depois.
 */
function fillStoryFiles(selectName) {
	let list = storyByCategory[byId('storyCategory').value] || [];
	let filter = byId('storyFilter').value.trim().toLowerCase();
	let select = byId('storyFile');
	select.innerHTML = "";
	list.forEach(function(n) {
		if (filter !== "" && n.toLowerCase().indexOf(filter) < 0) {
			return;
		}
		let opt = document.createElement('option');
		opt.value = n;
		opt.textContent = n;
		select.appendChild(opt);
	});
	if (selectName) {
		select.value = selectName;
	}
}

/*
 * loadMainStory()
 * O QUE FAZ: Toca o arquivo que está selecionado no menu de arquivos.
 * QUANDO RODA: Botão "Play".
 */
function loadMainStory() {
	let name = byId('storyFile').value;
	if (!name) {
		setStatus("Choose a story file first", true);
		return;
	}
	loadStoryFile(name);
}

/*
 * loadStoryFile(name, opts)
 * O QUE FAZ: Carrega um arquivo da pasta mainStory pelo nome (com ou sem ".js").
 * PARÂMETROS: name = nome do arquivo.
 *      opts.chain = true quando é a passagem automática ao próximo arquivo (então a barra TAP é pulada).
 */
function loadStoryFile(name, opts) {
	name = name.replace(/\.js$/i, "");
	loadConfigFile(storyPath + "/" + name + ".js", { scene: 0, type: "story", file: name, skipTap: !!(opts && opts.chain) }, opts || {});
}

/*
 * playStoryRelative(dir, fromAuto)
 * O QUE FAZ: Vai para o arquivo anterior (-1) ou seguinte (+1) DA MESMA CATEGORIA e já o toca. Nas pontas da lista só mostra um aviso.
 * PARÂMETROS: dir = -1 (Prev) ou +1 (Next).
 *      fromAuto = true quando foi chamada pela opção "Play the next file automatically".
 * QUANDO RODA: Botões Prev e Next, e no fim de uma história quando a opção automática está ligada.
 * DICA: Ignora o filtro de texto: segue a ordem completa da categoria.
 */
function playStoryRelative(dir, fromAuto) {
	let category = byId('storyCategory').value;
	let list = storyByCategory[category] || [];
	let current = byId('storyFile').value;
	let index = list.indexOf(current) + dir;
	if (index < 0 || index >= list.length) {
		if (fromAuto) {
			finishToIdle();
		}
		setStatus(dir > 0 ? "That was the last file of this category" : "That is the first file of this category");
		return;
	}
	byId('storyFilter').value = "";
	fillStoryFiles(list[index]);
	loadStoryFile(list[index], { chain: !!fromAuto });
}

