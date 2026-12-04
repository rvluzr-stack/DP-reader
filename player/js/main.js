/* ============================================================================
 *  main.js  -  O INÍCIO DO PLAYER
 * ----------------------------------------------------------------------------
 *  O QUE É: Quando a página termina de abrir, este arquivo liga tudo: prepara o desenho da tela, procura as suas imagens, monta a lista de histórias,
 *      e liga o teclado (Espaço e Enter avançam o texto).
 *  O QUE VOCÊ PODE MUDAR AQUI: Para mudar as teclas que avançam o texto, veja o "keydown" no fim da função init (troque ou acrescente teclas).
 *  NÃO MEXA: A ordem das chamadas dentro de init() importa (por exemplo, applyLayout precisa vir antes de probeSkin).
 *  TRABALHA JUNTO COM: todos os outros arquivos. Este é o último a ser lido (veja o fim do ScenePlayer.html).
 * ============================================================================ */
window.onload = function() {
	init();
}

/*
 * init()
 * O QUE FAZ: Prepara o player assim que a página abre: obtém o canvas das animações, desenha a tela horizontal vazia, mostra o aviso
 *      "No scene playing", procura as suas imagens da interface e o GIF do loading, monta o painel Stories,
 *      liga o "arrastar e soltar" do CardID.xml, o redimensionamento da janela e as teclas Espaço/Enter.
 * QUANDO RODA: Uma vez só, em window.onload (logo acima).
 * DICA: Para acrescentar uma tecla de atalho (por exemplo "S" para pular), copie o bloco do "keydown" e troque e.key.
 */
function init() {
	// O "pincel" do canvas onde as animações H são desenhadas.
	context2d = byId('animCanvas').getContext('2d');
	// Começa com a tela HORIZONTAL (417x320). Ela troca sozinha para vertical quando uma história começa.
	applyLayout(true, false);
	// Mostra o aviso "No scene playing" na tela vazia.
	setIdle(true);
	setStatus("");
	syncButtons();
	// Procura as suas imagens da interface (pasta uiimage) e usa as que existirem.
	probeSkin();
	// Procura o GIF do loading (LOADING_IMAGE, em settings.js).
	probeLoadingImage();
	// Monta os menus do painel "Stories" a partir da lista de arquivos (stories-list.js).
	buildStoryBrowser();
	// Prepara a galeria de cartas (aba Cards): lista, filtros, clique na grade e teclas.
	cardsInit();

	// Para soltar um arquivo XML na caixa
	let dropArea = byId('xmlArea');
	dropArea.addEventListener('dragenter', dropHandlerFunction, false);
	dropArea.addEventListener('dragleave', dropHandlerFunction, false);
	dropArea.addEventListener('dragover', dropHandlerFunction, false);
	dropArea.addEventListener('drop', dropXmlHandler, false);

	// Quando a janela muda de tamanho (ou o celular gira), a tela do jogo é reajustada.
	window.addEventListener('resize', fitScreen);
	window.addEventListener('orientationchange', fitScreen);

	// Espaço / Enter avançam o texto (menos quando você está digitando em um campo)
	document.addEventListener('keydown', function(e) {
		if (e.key !== ' ' && e.key !== 'Enter') {
			return;
		}
		let tag = document.activeElement ? document.activeElement.tagName : "";
		if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || tag === "BUTTON") {
			return;
		}
		e.preventDefault();
		advance();
	});

	// Embedded mode support when hosted inside the React HashRouter shell
	try {
		let params = new URLSearchParams(window.location.search);
		if (params.get('embed') === '1') {
			let tabsEl = document.querySelector('.tabs');
			if (tabsEl) {
				tabsEl.style.display = 'none';
			}
			fitScreen();
		}
		if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
			fetch('/CardID.xml')
				.then(function(res) { return res.ok ? res.text() : null; })
				.then(function(xmlText) {
					if (!xmlText) return;
					let parser = new DOMParser();
					let xmlDoc = parser.parseFromString(xmlText, 'text/html');
					let cardDataList = xmlDoc.getElementsByTagName('CardIDData');
					let cardListElement = byId('cardIDList');
					let htmlToInsert = '';
					for (let i = 0; i < cardDataList.length; i++) {
						htmlToInsert += "<option value='" + cardDataList[i].getAttribute('CardID') + "'>" + cardDataList[i].getAttribute('CardName') + '</option>';
					}
					if (cardListElement && htmlToInsert) {
						cardListElement.innerHTML = htmlToInsert;
					}
				})
				.catch(function() {});
		}
		let applyEmbedMode = function(mode) {
			let hPanel = byId('inputCardId') ? byId('inputCardId').closest('.panel') : null;
			let sPanel = byId('storyCategory') ? byId('storyCategory').closest('.panel') : null;
			if (mode === 'hscenes') {
				if (hPanel) hPanel.style.display = '';
				if (sPanel) sPanel.style.display = 'none';
			} else if (mode === 'stories') {
				if (hPanel) hPanel.style.display = 'none';
				if (sPanel) sPanel.style.display = '';
			} else {
				if (hPanel) hPanel.style.display = '';
				if (sPanel) sPanel.style.display = '';
			}
			fitScreen();
		};
		let initialMode = params.get('mode');
		if (initialMode) {
			applyEmbedMode(initialMode);
		}
		let initialCardId = params.get('cardId');
		let initialScene = parseInt(params.get('scene') || '', 10);
		let initialStory = params.get('story');
		if (initialCardId) {
			byId('inputCardId').value = initialCardId;
			if (!isNaN(initialScene) && initialScene > 0) {
				setTimeout(function() {
					loadStoryById(initialScene, 'a');
				}, 120);
			}
		} else if (initialStory) {
			setTimeout(function() {
				let cat = storyCategory(initialStory);
				if (byId('storyCategory')) {
					byId('storyCategory').value = cat;
					fillStoryFiles(initialStory);
				}
				loadStoryFile(initialStory);
			}, 120);
		}
		window.addEventListener('message', function(ev) {
			if (ev.origin !== window.location.origin) return;
			if (!ev.data || !ev.data.type) return;
			if (ev.data.type === 'SET_MODE') {
				applyEmbedMode(ev.data.mode);
			} else if (ev.data.type === 'LOAD_SCENE' && ev.data.cardId) {
				showView('player');
				byId('inputCardId').value = String(ev.data.cardId);
				if (ev.data.scene) {
					loadStoryById(Number(ev.data.scene), 'a');
				}
			} else if (ev.data.type === 'LOAD_STORY' && ev.data.storyFile) {
				showView('player');
				let storyFile = String(ev.data.storyFile);
				let cat = ev.data.category || storyCategory(storyFile);
				if (byId('storyCategory')) {
					byId('storyCategory').value = cat;
					fillStoryFiles(storyFile);
				}
				loadStoryFile(storyFile);
			}
		});
	} catch (e) {
		// Standalone file:// mode safely ignores URLSearchParams/fetch hooks
	}
}
