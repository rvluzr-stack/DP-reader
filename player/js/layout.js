/* ============================================================================
 *  layout.js  -  FORMATO DA TELA (VERTICAL / HORIZONTAL) E TAMANHO
 * ----------------------------------------------------------------------------
 *  O QUE É: A tela do jogo tem dois formatos reais: VERTICAL 320x416 (história) e HORIZONTAL 417x320 (cenas H).
 *      Este arquivo troca entre os dois, aumenta/diminui a tela para caber na janela, e escreve a linha de aviso embaixo da tela.
 *  O QUE VOCÊ PODE MUDAR AQUI: Em fitScreen(): "70" é o espaço reservado embaixo; "0.5" e "4" são o menor e o maior zoom permitidos.
 *  NÃO MEXA: Os tamanhos 417, 320 e 416 são os do jogo original. Mudá-los desalinha personagens e botões (que usam as mesmas medidas no css/screen.css).
 *  TRABALHA JUNTO COM: css/screen.css (as classes "portrait", "landscape" e "pos-side").
 * ============================================================================ */
//////////////////////////////////////////////////////////////////////
// Formato da tela (vertical / horizontal) e tamanho
//////////////////////////////////////////////////////////////////////
/*
 * SIDE_ELEMENTS  (os elementos que mudam de posição no formato horizontal)
 * Lista dos ids dos elementos que recebem a classe "pos-side" quando a tela está horizontal.
 * Se você criar um elemento novo que precise de posição diferente em cada formato, acrescente o id dele aqui
 * e escreva as duas regras (normal e ".pos-side") no css/screen.css.
 */
var SIDE_ELEMENTS = ['pnovel-container', 'pnovel-stage', 'pnovel-message', 'pnovel-speaker', 'pnovel-hide-btn-img', 'pnovel-hide-btn',
	'pnovel-auto-btn', 'pnovel-auto-btn-img', 'pnovel-skip-btn', 'pnovel-sound-btn', 'pnovel-sound-btn-img', 'pnovel-loading',
	'pnovel-audio-checkF', 'pnovel-audio-check-popup', 'tapObi'];

/*
 * applyLayout(posSide, posTop)
 * O QUE FAZ: Coloca a tela no formato pedido: liga/desliga as classes "landscape"/"portrait" na tela e "pos-side"/"pos-top" nos
 *      elementos de SIDE_ELEMENTS. Depois atualiza as imagens da interface (refreshSkin) e o tamanho (fitScreen).
 * PARÂMETROS: posSide = true para HORIZONTAL (cenas H), false para VERTICAL (história).
 *      posTop = true para a janela de texto no TOPO (só existe no formato horizontal).
 * QUANDO RODA: Ao começar cada cena (o próprio arquivo da cena diz se é horizontal) e uma vez na abertura.
 */
function applyLayout(posSide, posTop) {
	let screen = byId('screen');
	screen.classList.toggle('landscape', !!posSide);
	screen.classList.toggle('portrait', !posSide);
	SIDE_ELEMENTS.forEach(function(id) {
		let el = byId(id);
		el.classList.toggle('pos-side', !!posSide);
		el.classList.toggle('pos-top', !!(posSide && posTop));
	});
	layoutSide = !!posSide;
	layoutTop = !!(posSide && posTop);
	refreshSkin();
	fitScreen();
}

/*
 * fitScreen()
 * O QUE FAZ: Calcula o zoom da tela do jogo e o aplica. Na opção "Fit window" o zoom é o maior que cabe na janela (tanto na largura
 *      quanto na altura); nas opções 1x, 2x, 3x usa o número escolhido. O zoom fica sempre entre 0.5x e 4x.
 * QUANDO RODA: Ao trocar o formato, ao mudar a opção "Screen size", e quando a janela muda de tamanho ou o celular gira.
 * DICA: A tela é desenhada no tamanho original do jogo e depois ampliada (CSS "transform: scale"), por isso fica igual ao jogo em qualquer tamanho.
 */
function fitScreen() {
	let landscape = byId('screen').classList.contains('landscape');
	let w = landscape ? 417 : 320;
	let h = landscape ? 320 : 416;
	let mode = byId('scaleMode').value;
	let k;
	if (mode === "fit") {
		let cell = byId('stageCell');
		let availW = cell.clientWidth > 0 ? cell.clientWidth : w;
		let availH = Math.max(240, window.innerHeight - 70);
		k = Math.min(availW / w, availH / h);
	} else {
		k = parseFloat(mode);
	}
	k = Math.max(0.5, Math.min(k, 4));
	byId('viewport').style.width = (w * k) + "px";
	byId('viewport').style.height = (h * k) + "px";
	byId('screen').style.transform = "scale(" + k + ")";
}

/*
 * setIdle(idle)
 * O QUE FAZ: Mostra (true) ou esconde (false) o texto cinza "No scene playing / Choose a card..." que aparece na tela quando nada está tocando.
 */
function setIdle(idle) {
	byId('idleHint').style.display = idle ? "block" : "none";
}

/*
 * setStatus(text, isError)
 * O QUE FAZ: Escreve uma mensagem na linha embaixo da tela. Se isError for true, a mensagem fica vermelha.
 * DICA: É onde aparecem avisos como "Could not load the file..." ou "Please enter a Card ID first". Para traduzir essas mensagens, procure o texto entre aspas nos arquivos loader.js e stories.js.
 */
function setStatus(text, isError) {
	let el = byId('status');
	el.textContent = text;
	el.className = isError ? "error" : "";
}

