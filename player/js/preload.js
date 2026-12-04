/* ============================================================================
 *  preload.js  -  CARREGA AS IMAGENS ANTES DA CENA
 * ----------------------------------------------------------------------------
 *  O QUE É: Como o jogo original, o player carrega TODAS as imagens de uma cena (fundos, personagens, folhas de animação) antes de começar.
 *      Assim não há "piscadas" nem tela branca no meio da cena. Arquivos que faltam no seu computador aparecem em laranja embaixo da tela e a cena continua.
 *  O QUE VOCÊ PODE MUDAR AQUI: Os nomes das pastas ficam em settings.js. O limite de 5 downloads ao mesmo tempo (igual ao jogo) está em preloadAll().
 *  TRABALHA JUNTO COM: settings.js (pastas), commands.js (usa as imagens carregadas).
 * ============================================================================ */
//////////////////////////////////////////////////////////////////////
// Pré-carregamento (o jogo carrega tudo antes de começar)
//////////////////////////////////////////////////////////////////////
/*
 * charaUrl(chara, file)
 * O QUE FAZ: Monta o endereço da imagem de um personagem: pasta de personagens + "path" do personagem + nome do arquivo.
 */
function charaUrl(chara, file) {
	return fgimagePath + "/" + chara.path + file;
}

/*
 * bgUrl(value)
 * O QUE FAZ: Monta o endereço de um fundo. Se o nome não tem extensão, acrescenta ".jpg" (bg5 -> bg5.jpg).
 */
function bgUrl(value) {
	return bgPath + "/" + (value.indexOf(".") < 0 ? value + ".jpg" : value);
}

/*
 * sheetUrl(relativePath)
 * O QUE FAZ: Monta o endereço da folha de animação H. O jogo no PC usa a versão de alta resolução, com "_pc" no nome, por isso o player acrescenta "_pc" (1300100_mv_1.jpg -> 1300100_mv_1_pc.jpg).
 */
function sheetUrl(relativePath) {
	let url = animeimagePath + "/" + relativePath;
	let dot = url.lastIndexOf(".");
	return url.substring(0, dot) + "_pc" + url.substring(dot);
}

/*
 * collectUrls(ctx)
 * O QUE FAZ: Lê o arquivo da cena e faz a lista de TUDO que ela vai usar: os fundos (showBG), as folhas de animação (showMV), e todas as imagens de todos os personagens
 *      (todos os corpos/expressões).
 */
function collectUrls(ctx) {
	let cfg = ctx.cfg;
	let urls = new Set();
	let list = cfg.scenario[cfg.scenario.current];
	let mode = byId('fpsMode').value;

	for (let i = 0; i < list.length; i++) {
		if (list[i].cmd === "showBG") {
			urls.add(bgUrl(list[i].value));
		} else if (list[i].cmd === "showMV") {
			let anime = cfg.info && cfg.info.anime && cfg.info.anime[list[i].value];
			if (anime && anime[mode] && anime[mode][0]) {
				urls.add(sheetUrl(anime[mode][0]));
			}
		}
	}
	for (let key in cfg.chara) {
		let chara = cfg.chara[key];
		if (!chara || !chara.src) {
			continue;
		}
		if (chara.src.body) {
			urls.add(charaUrl(chara, chara.src.body));
		}
		let types = chara.src.parts && chara.src.parts.body && chara.src.parts.body.type;
		for (let t in types) {
			if (types[t] && types[t].src) {
				urls.add(charaUrl(chara, types[t].src));
			}
		}
	}
	return Array.from(urls);
}

/*
 * markFailed(ctx, url)
 * O QUE FAZ: Anota que um arquivo não pôde ser carregado (só uma vez por arquivo).
 */
function markFailed(ctx, url) {
	if (ctx.failed.indexOf(url) < 0) {
		ctx.failed.push(url);
	}
}

/*
 * loadImage(ctx, url)
 * O QUE FAZ: Carrega UMA imagem e guarda em ctx.images. Nunca dá erro: se o arquivo não existe, só anota em "failed" e segue. Desiste de um arquivo depois de 30 segundos.
 */
function loadImage(ctx, url) {
	return new Promise(function(resolve) {
		let img = new Image();
		let timer = setTimeout(function() {
			markFailed(ctx, url);
			resolve(null);
		}, 30000);
		img.onload = function() {
			clearTimeout(timer);
			ctx.images.set(url, img);
			resolve(img);
		};
		img.onerror = function() {
			clearTimeout(timer);
			markFailed(ctx, url);
			resolve(null);
		};
		img.src = url;
	});
}

/*
 * ensureImage(ctx, url)
 * O QUE FAZ: Devolve a imagem se já foi carregada; se não foi (e não é um arquivo conhecido como faltando), tenta carregar agora.
 */
async function ensureImage(ctx, url) {
	let img = ctx.images.get(url);
	if (img) {
		return img;
	}
	if (ctx.failed.indexOf(url) >= 0) {
		return null;	// Já se sabe que este arquivo não existe
	}
	img = await loadImage(ctx, url);
	checkAbort(ctx);
	showLoadWarnings(ctx);
	return img;
}

/*
 * showLoadWarnings(ctx)
 * O QUE FAZ: Escreve a linha laranja "Missing files (N): ..." embaixo da tela, com os 5 primeiros arquivos que faltaram.
 * DICA: Esta linha é a melhor pista quando um personagem ou fundo não aparece: ela diz o endereço exato que o player procurou.
 */
function showLoadWarnings(ctx) {
	let el = byId('loadWarnings');
	if (ctx.failed.length == 0) {
		el.textContent = "";
		return;
	}
	let shown = ctx.failed.slice(0, 5).join("  |  ");
	el.textContent = "Missing files (" + ctx.failed.length + "): " + shown + (ctx.failed.length > 5 ? "  | ..." : "");
}

/*
 * preloadAll(ctx)
 * O QUE FAZ: Carrega todas as imagens da lista de collectUrls(), 5 ao mesmo tempo (limite do jogo), mostrando o progresso na tela de loading.
 */
async function preloadAll(ctx) {
	let urls = collectUrls(ctx);
	let total = urls.length;
	let done = 0;
	showLoading(true, "0 / " + total);
	let worker = async function() {
		while (urls.length > 0) {
			checkAbort(ctx);
			let url = urls.shift();
			await loadImage(ctx, url);
			done++;
			if (currentCtx === ctx) {
				showLoading(true, done + " / " + total);
			}
		}
	};
	// Mesmo limite do jogo: 5 downloads ao mesmo tempo
	await Promise.all([worker(), worker(), worker(), worker(), worker()]);
	checkAbort(ctx);
	showLoadWarnings(ctx);
	if (ctx.failed.length > 0) {
		console.warn("Missing files:", ctx.failed);
	}
}

