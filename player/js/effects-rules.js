/* ============================================================================
 *  effects-rules.js  -  QUANDO OS EFEITOS AUTOMÁTICOS ACONTECEM   *** ARQUIVO PARA VOCÊ EDITAR ***
 * ----------------------------------------------------------------------------
 *  O QUE É
 *    O jogo original só fazia efeitos quando o arquivo da cena mandava. Este arquivo ensina o player a
 *    criar efeitos SOZINHO, olhando o texto e a expressão do personagem:
 *       1) texto em MAIÚSCULAS (gritando)                -> o fundo balança
 *       2) personagem muda para uma expressão (humor)     -> o que você escolher (fundo balança, vibra, pula)
 *       3) palavras no texto (ataque, dor...)             -> o que você escolher (pular, vibrar)
 *
 *  OS EFEITOS QUE EXISTEM (use estes nomes, entre aspas):
 *       "shakeBG"  o fundo balança (dura 1,1 segundo)
 *       "jump"     o personagem dá um pulinho
 *       "vibe"     o personagem balança para os lados, devagar e mais largo
 *       "vibes"    o personagem treme rápido e de leve
 *
 *  QUEM SOFRE O EFEITO ("target") - só vale para jump / vibe / vibes:
 *       "self"     o personagem cuja expressão acabou de mudar (só nas regras de humor)
 *       "speaker"  quem está falando agora
 *       "others"   todos os personagens na tela, menos quem está falando
 *       "all"      todos os personagens na tela (é o padrão se você não escrever o target)
 *
 *  COMO EDITAR
 *    - Mude os valores e salve; recarregue a página com Ctrl+F5.
 *    - Para ligar / desligar TUDO sem editar o arquivo: caixa "Auto effects" na página.
 *    - Cada regra é uma lista entre [ ]. Para vários efeitos, separe com vírgula: [ {...}, {...} ].
 *    - Linhas que começam com // são só comentário (não fazem nada). Para "ligar" um exemplo, apague o // do começo.
 *    - Não apague vírgulas, chaves { } nem colchetes [ ].
 * ============================================================================ */
var EFFECT_RULES = {

	// Chave geral deste arquivo: true = ligado, false = tudo desligado.
	enabled: true,

	// Tempo mínimo (ms) entre duas execuções da MESMA regra, para não repetir o efeito sem parar.
	// 1200 = 1,2 segundo. Aumente se os efeitos estiverem aparecendo demais.
	cooldown: 1200,

	// ------------------------------------------------------------------
	// REGRA 1 - TEXTO EM MAIÚSCULAS (gritando)
	// ------------------------------------------------------------------
	// Dispara quando o texto tem pelo menos "minLetters" letras E pelo menos "minRatio" delas estão em maiúscula.
	//   minRatio vai de 0 a 1: 0.8 = 80% das letras em maiúscula.
	// Textos em japonês não têm maiúscula/minúscula, então esta regra nunca dispara neles.
	caps: {
		enabled: true,          // false = desliga só esta regra
		minLetters: 4,          // "STOP" tem 4 letras; "OK" (2) não conta
		minRatio: 0.8,
		effects: [ { effect: "shakeBG" } ]
	},

	// ------------------------------------------------------------------
	// REGRA 2 - HUMOR DO PERSONAGEM (pela expressão = pelo arquivo do corpo)
	// ------------------------------------------------------------------
	// As expressões do rosto são arquivos de corpo diferentes (130010001.png, 130010002.png...).
	// Nos arquivos de cena, elas aparecem como  changeCharaBody ... type:"02".
	// Aqui você diz qual "tipo" é qual humor, PERSONAGEM POR PERSONAGEM:
	//
	//    "ID do personagem": { "tipo do corpo": "nome do humor" },
	//
	//   - o "ID do personagem" é o número da pasta dele (1300100 para o Ancient Dragon).
	//   - o "tipo do corpo" são os dois últimos números do arquivo: 130010002.png -> "02".
	//     Use "default" para o corpo que aparece quando o ShowChara não diz o tipo.
	//   - o "nome do humor" pode ser qualquer palavra (angry, hurt, sad...), mas só os humores
	//     listados em moodEffects (logo abaixo) fazem alguma coisa.
	//   - Quando o humor MUDA para um que tem efeito, o efeito dispara uma vez.
	moods: {
		"1300100": { "02": "angry" }
		// Exemplos (apague o // para usar; lembre da vírgula entre os personagens):
		// "1300100": { "02": "angry", "03": "hurt" },
		// "1200010": { "01": "angry" },
	},

	// O que acontece quando o personagem muda para cada humor.
	moodEffects: {
		angry: [ { effect: "shakeBG" }, { effect: "vibes", target: "self" } ],
		hurt:  [ { effect: "jump", target: "self" } ]
	},

	// ------------------------------------------------------------------
	// REGRA 3 - PALAVRAS NO TEXTO (um ataque, uma pancada...)
	// ------------------------------------------------------------------
	// "pattern" é uma "expressão regular" (um jeito de procurar palavras):
	//    /\b(palavra1|palavra2)\b/i     -> o \b marca o limite da palavra, o "i" ignora maiúsculas/minúsculas.
	//    Para acrescentar uma palavra: coloque "|nova" dentro dos parênteses, ex: (attack|strike|nova)
	//    NÃO coloque a letra g depois da barra final (/i está certo; /gi está errado).
	// Para textos em japonês, escreva as palavras em japonês, ex:  /(攻撃|殴|蹴)/
	keywords: [
		{
			pattern: /\b(attacks?|attacked|strikes?|struck|slash(es|ed)?|blow|punch(es|ed)?|kick(s|ed)?)\b/i,
			effects: [ { effect: "jump", target: "others" } ]
		}
		// Exemplo (apague o // para usar; lembre da vírgula depois da chave anterior):
		// { pattern: /\b(ouch|argh)\b/i, effects: [ { effect: "vibes", target: "speaker" } ] },
	]
};
