/* ============================================================================
 *  commands.js  -  O QUE CADA COMANDO DA CENA FAZ
 * ----------------------------------------------------------------------------
 *  O QUE É: Os arquivos de cena do jogo são uma lista de comandos: {cmd:"ShowChara"...}, {cmd:"setText"...}, {cmd:"showBG"...}. A função execCmd() abaixo
 *      tem um "case" para cada comando e chama a função certa (que fica em characters.js, text.js, stage.js...).
 *  O QUE VOCÊ PODE MUDAR AQUI: Aqui você ensina o player um COMANDO NOVO: copie um case parecido, mude o nome entre aspas e chame a sua função.
 *      Comandos que o player não conhece só geram um aviso no Console (F12): "** cmd to implement **".
 *  NÃO MEXA: O "return" do comando "end" (é o que termina a cena).
 *  TRABALHA JUNTO COM: runner.js (chama execCmd), characters.js, stage.js, text.js, voices.js, movie.js.
 * ============================================================================ */
//////////////////////////////////////////////////////////////////////
// Comandos
//////////////////////////////////////////////////////////////////////
/*
 * charaOf(ctx, value)
 * O QUE FAZ: Acha os dados de um personagem pelo nome usado no comando (por exemplo "Chr" ou "1300100"): o id, a ficha dele no arquivo da cena e o nome original.
 *      Dá erro se o personagem não existe no arquivo.
 */
function charaOf(ctx, value) {
	let info = ctx.cfg.info && ctx.cfg.info.chara && ctx.cfg.info.chara[value];
	let id = info ? info.id : value;
	let chara = ctx.cfg.chara[id];
	if (!chara) {
		throw new Error("Unknown character: " + value);
	}
	return { id: id, chara: chara, key: value };
}

/*
 * execCmd(ctx, cmd)
 * O QUE FAZ: Executa UM comando da cena. Devolve "end" só quando é o comando final da cena.
 * PARÂMETROS: cmd = o comando, por exemplo {cmd:"ShowChara", value:"Chr", opt:{pos:"right"}}.
 *      cmd.cmd é o nome; cmd.value e cmd.opt são os dados do comando.
 */
async function execCmd(ctx, cmd) {
	checkAbort(ctx);
	switch (cmd.cmd) {
		// pg = "page break": espera o clique e apaga o texto. Com value:true no começo da cena é a faixa "TAP".
		case "pg": {
			// {cmd:"pg", value:true} é uma quebra de página que SEMPRE espera um clique, mesmo no Auto. No começo da cena
			// (ainda sem texto) ela é a faixa "TAP" do jogo.
			let forced = cmd.value === true;
			if (forced && !hasMessageText()) {
				if (ctx.skipTap) {
					break;
				}
				showTap(true);
				try {
					await waitAdvance(ctx, 0);
				} finally {
					showTap(false);
				}
				break;
			}
			await pgWait(ctx, forced);
			break;
		}

		// loadVoice = o jogo pré-carregava a voz. Aqui a voz é lida só na hora de tocar, então não faz nada.
		case "loadVoice":
			break;	// A voz só é lida na hora de tocar (o jogo original a pré-carregava)

		// peroperostart = início de uma cena: deixa a tela limpa.
		case "peroperostart":
			clearStage();
			break;

		// showBG = mostra uma imagem de fundo (bgimage/NOME.jpg).
		case "showBG": {
			let img = byId('pnovel-bgimg');
			img.src = bgUrl(cmd.value);
			img.style.visibility = "visible";
			break;
		}

		// shakeBG = o fundo balança por cerca de 1 segundo (o jogo espera acabar).
		case "shakeBG":
			await shakeBG(ctx);
			break;

		// ShowChara = personagem aparece (fade). opt.pos = left / center / right; opt.type = qual expressão.
		case "ShowChara":
			await showChara(ctx, cmd.value, cmd.opt);
			break;

		// HideChara = personagem some na hora.
		case "HideChara": {
			let who = charaOf(ctx, cmd.value);
			removeChara(ctx, who.id);
			break;
		}

		// ShowCharaFrameIn = personagem DESLIZA para dentro da tela.
		case "ShowCharaFrameIn":
			await showCharaFrameIn(ctx, cmd.value, cmd.opt);
			break;

		// HideCharaFrameOut = personagem DESLIZA para fora da tela.
		case "HideCharaFrameOut":
			await hideCharaFrameOut(ctx, cmd.value, cmd.opt);
			break;

		// moveChara = personagem desliza de uma posição para outra.
		case "moveChara":
			await moveChara(ctx, cmd.value, cmd.opt);
			break;

		// moveEffect = pulo (jump) ou tremor (vibes / vibe). Não espera o fim, como no jogo.
		case "moveEffect":
			moveEffect(ctx, cmd.value, cmd.opt);	// Não espera o efeito acabar, como no jogo
			break;

		// zoomChara / resetZoomChara = aproxima a câmera de um lado (center / left / right) e volta.
		case "zoomChara":
			await zoomChara(ctx, cmd.value);
			break;

		case "resetZoomChara":
			await resetZoomChara(ctx);
			break;

		// changeCharaBody = troca a imagem (expressão/pose) do personagem. opt.type escolhe qual.
		case "changeCharaBody":
			await changeCharaBody(ctx, cmd.value, cmd.opt);
			break;

		// talk_char = quem fala agora: escreve o nome na placa e escurece quem NÃO está falando.
		case "talk_char": {
			let info = ctx.cfg.info && ctx.cfg.info.chara && ctx.cfg.info.chara[cmd.value];
			let name = info ? info.name : (ctx.cfg.chara[cmd.value] ? ctx.cfg.chara[cmd.value].name_j : "");
			byId('pnovel-speaker').textContent = name;
			toggleDark(ctx, cmd.value);
			break;
		}

		// setText = escreve o texto na janela, letra por letra (text.js).
		case "setText":
			await setText(ctx, cmd.value);
			break;

		// playVoice = toca a voz (voices.js).
		case "playVoice":
			await playVoice(ctx, cmd.value);
			break;

		// showMV = começa uma animação H (movie.js). hideMV a para.
		case "showMV":
			await playMovie(ctx, cmd.value, cmd.opt && cmd.opt.speed);
			break;

		case "hideMV":
			stopMovie();
			byId('animCanvas').style.visibility = "hidden";
			break;

		// onWhiteOut / offWhiteOut = a tela vai a BRANCO e volta. onBlackOut / offBlackOut = a tela vai a PRETO e volta.
		case "onWhiteOut":
			await flashOn(ctx, "white", cmd.value);
			break;

		case "offWhiteOut":
			await flashOff(ctx, "white", cmd.value);
			break;

		case "onBlackOut":
			await flashOn(ctx, "black", cmd.value);
			break;

		case "offBlackOut":
			await flashOff(ctx, "black", cmd.value);
			break;

		// showStageInfo = no jogo original também ficava escondido; não faz nada.
		case "showStageInfo":
			break;	// No jogo original também ficava escondido

		// end = fim da cena.
		case "end":
			return "end";

		// Qualquer outro comando é só avisado no Console (F12). Para ensinar um comando novo, acrescente um "case" acima.
		default:
			console.warn("** cmd to implement ** " + cmd.cmd, cmd);
			break;
	}
}

