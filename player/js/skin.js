/* ============================================================================
 *  skin.js  -  ACHA AS SUAS IMAGENS DA INTERFACE E O GIF DO LOADING
 * ----------------------------------------------------------------------------
 *  O QUE É: Procura, na pasta uiimage, cada imagem da interface (janela de texto, botões, seta...). O que existir é usado;
 *      o que faltar é DESENHADO pela própria página (css/skin-drawn.css). Assim você pode entregar as imagens aos poucos.
 *  O QUE VOCÊ PODE MUDAR AQUI: Os nomes das imagens procuradas ficam em UI_IMAGES (settings.js). A pasta é uiimagePath (settings.js).
 *  NÃO MEXA: O nome das classes "u-..." e das variáveis "--img-..." criadas aqui é usado pelos arquivos css/skin-images.css e css/skin-drawn.css.
 *  TRABALHA JUNTO COM: css/skin-images.css (usa as variáveis --img-...) e css/skin-drawn.css (usa as classes u-...).
 * ============================================================================ */
/*
 * layoutSide / layoutTop  (o formato atual da tela)
 * layoutSide = true quando a tela está HORIZONTAL (cenas H); false quando está VERTICAL (história).
 * layoutTop  = true quando a janela de texto fica em CIMA da tela. Preenchidas por applyLayout() (layout.js).
 */
var layoutSide = true, layoutTop = false;

/*
 * probeSkin()
 * O QUE FAZ: Tenta carregar, uma por uma, as 13 imagens listadas em UI_IMAGES (por exemplo adv_tate.png).
 *      Para cada imagem que EXISTE: (1) acrescenta uma classe u-NOME no elemento <html> (ex.: u-adv_tate),
 *      (2) cria a variável de CSS --img-NOME com o endereço completo da imagem, e (3) chama refreshSkin().
 * QUANDO RODA: Uma vez, na abertura da página (init). As imagens que você colocar na pasta depois exigem recarregar a página (Ctrl+F5).
 * DICA: O endereço é guardado completo (file:///...) para funcionar mesmo que o player esteja em outra pasta.
 */
function probeSkin() {
	UI_IMAGES.forEach(function(name) {
		let img = new Image();
		img.onload = function() {
			document.documentElement.classList.add('u-' + name);
			// Os arquivos css usam esta variável (veja css/skin-images.css). O endereço é guardado completo para funcionar de qualquer pasta.
			let url = new URL(uiimagePath + "/" + name + ".png", document.baseURI).href;
			document.documentElement.style.setProperty('--img-' + name, 'url("' + url + '")');
			refreshSkin();
		};
		img.src = uiimagePath + "/" + name + ".png";
	});
}

/*
 * refreshSkin()
 * O QUE FAZ: Decide se a janela de texto usa a SUA imagem ou o desenho da página, conforme o formato da tela:
 *      vertical -> precisa de adv_tate.png; horizontal -> adv_yoko_down.png (ou adv_yoko_up.png se a janela estiver no topo).
 *      Também liga "skin-popup" quando existem as 3 imagens da janela de som (btn_yes, btn_no, ougi_table).
 * QUANDO RODA: Sempre que uma imagem é encontrada e sempre que a tela troca entre vertical e horizontal.
 */
function refreshSkin() {
	let c = document.documentElement.classList;
	let has = c.contains.bind(c);
	let windowArt = layoutSide ? (layoutTop ? has('u-adv_yoko_up') : has('u-adv_yoko_down')) : has('u-adv_tate');
	byId('screen').classList.toggle('skin-img', windowArt);
	c.toggle('skin-popup', has('u-btn_yes') && has('u-btn_no') && has('u-ougi_table'));
}

/*
 * probeLoadingImage()
 * O QUE FAZ: Procura o arquivo LOADING_IMAGE (settings.js). Se existir, mostra a imagem ao lado do texto "Loading....." da tela de carregamento.
 * QUANDO RODA: Uma vez, na abertura da página.
 * DICA: Para trocar o GIF, basta substituir o arquivo player/loading.gif (ou mudar o caminho em settings.js). O tamanho está em css/screen.css.
 */
function probeLoadingImage() {
	let img = new Image();
	img.onload = function() {
		let el = byId('pnovel-loading-gif');
		el.src = LOADING_IMAGE;
		el.style.display = "block";
	};
	img.src = LOADING_IMAGE;
}
