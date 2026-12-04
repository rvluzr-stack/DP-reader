/* ============================================================================
 *  cards-data.js  -  O QUE VOCÊ ESCREVE SOBRE CADA CARTA   *** ARQUIVO PARA VOCÊ EDITAR ***
 * ----------------------------------------------------------------------------
 *  O QUE É:  a frase da carta (texto e voz), a descrição e os detalhes que aparecem no painel da carta, na aba Cards.
 *      O jogo original não guardava esses textos em arquivo nenhum, por isso você escreve aqui. Só as cartas que
 *      você preencher mostram o texto; as outras mostram um aviso em cinza (e a voz padrão ainda toca).
 *
 *  FORMATO DE CADA CARTA (copie, cole e preencha). DICA: abra a carta na aba Cards e aperte "Copy data template":
 *  ele copia este molde já com o ID e o nome certos, pronto para colar aqui.
 *
 *      "ID DA CARTA": {
 *          name: "Nome",                    // (opcional) troca o nome que veio do CardID.xml
 *          phrase: { text: "A frase.", voice: "1300100_f01_1" },
 *          description: "Descrição da carta.",
 *          details: { "Illustrator": "...", "Skill": "..." }     // (opcional) linhas extras: "nome do detalhe": "valor"
 *      },
 *
 *  - "voice" é o nome do arquivo de voz, SEM a extensão (.aac / .ogg), da pasta de vozes da carta
 *      (sound\1300100\1300100_f01_1.aac). Se você não escrever o voice, vale  ID_f01_1  (veja CARD_VOICE_TEMPLATE em settings.js).
 *  - Para uma carta com VÁRIAS frases (uma por clique na imagem), troque "phrase" por "phrases":
 *          phrases: [
 *              { text: "Primeira frase.", voice: "1300100_f01_1" },
 *              { text: "Segunda frase.",  voice: "1300100_f01_2" }
 *          ],
 *  - Uma carta por bloco, separadas por vírgula. Aspas dentro do texto devem vir assim: \"  (ex.: "Ele disse \"oi\"").
 *    Para quebrar a linha dentro de um texto use \n.
 *  - As aspas e vírgulas são obrigatórias. Se a página parar de funcionar depois de editar, aperte F12 > Console:
 *      o erro mostra a linha deste arquivo onde faltou uma vírgula ou aspas.
 *  NÃO MEXA: o nome da variável CARDS_DATA e as chaves { } externas.
 * ============================================================================ */
var CARDS_DATA = {

	// Exemplo (apague os // do começo das linhas para ver como fica na aba Cards):
	// "1300100": {
	//     phrase: { text: "(escreva aqui a frase da carta)", voice: "1300100_f01_1" },
	//     description: "(escreva aqui a descrição da carta)",
	//     details: { "Illustrator": "(nome)" }
	// },

};
