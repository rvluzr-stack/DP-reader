/* ============================================================================
 *  cards-list.js  -  A LISTA DE CARTAS (IDs e nomes)
 * ----------------------------------------------------------------------------
 *  O QUE É:  só dados. Cada carta é um par  ["ID", "[RARIDADE] Nome"]  (é o mesmo conteúdo do CardID.xml).
 *      A galeria (cards.js) usa esta lista para montar a grade.
 *  COMO PREENCHER (escolha um jeito):
 *      A) Aperte "Load CardID.xml" na aba Cards e escolha o arquivo CardID.xml: a lista é lida na hora e guardada na memória do
 *         navegador (vale para as próximas vezes, neste mesmo navegador).
 *      B) Gere este arquivo uma vez só, com um comando. Abra o PowerShell na pasta onde está o ScenePlayer.html
 *         (clique na barra de endereço do Explorador, digite powershell e Enter) e rode:
 *
 *         $x = [xml](Get-Content CardID.xml -Encoding UTF8)
 *         $items = $x.CardIDList.CardIDData | ForEach-Object { '["' + $_.CardID + '","' + ($_.CardName -replace '"','\"') + '"]' }
 *         Set-Content -Encoding UTF8 player\js\cards-list.js ("var CARDS_LIST = [`n" + ($items -join ",`n") + "`n];")
 *
 *         (isto SUBSTITUI este arquivo por um com todas as cartas.)
 *  NÃO MEXA: o nome da variável CARDS_LIST.
 * ============================================================================ */
var CARDS_LIST = [
	// Exemplo do formato (apague o // para testar):
	// ["1300100", "[SSR] Ancient Dragon"],
];
