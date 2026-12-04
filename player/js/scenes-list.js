/* ============================================================================
 *  scenes-list.js  -  AS CENAS QUE EXISTEM DE CADA CARTA
 * ----------------------------------------------------------------------------
 *  O QUE É:  só dados. Os nomes dos arquivos de cena (pnovel.config_ID_N_a / _h) da pasta dest\adult, sem ".js", separados por um espaço.
 *      A aba Cards usa esta lista para mostrar, em cada carta, só as cenas que EXISTEM (e a bolinha verde nos ícones).
 *      Navegadores não conseguem "olhar dentro de uma pasta", por isso a lista é gerada uma vez por um comando.
 *  SE ESTIVER VAZIA: a galeria mostra os botões Scene 1, 2 e 3 em todas as cartas (com um aviso).
 *  COMO GERAR (de novo, se acrescentar ou apagar cenas): abra o PowerShell e rode as 3 linhas. Elas servem para qualquer
 *      computador: troque só o caminho da primeira linha pela pasta dest\adult do seu jogo.
 *
 *      cd "C:\Users\User\Downloads\Documentos Concorrente\Provas TCE 01\DP\Organização\cdn00.drapro-nutaku.dmmgames.com\static\adv\dest\adult"
 *      $n = (Get-ChildItem -Filter pnovel.config_*.js).BaseName -join " "
 *      Set-Content -Encoding UTF8 "..\..\..\..\..\player\js\scenes-list.js" "var SCENE_FILES = `"$n`".split(`" `");"
 *
 *      (isto SUBSTITUI este arquivo por um com a lista completa.)
 *  NÃO MEXA: o nome da variável SCENE_FILES.
 * ============================================================================ */
var SCENE_FILES = "".split(" ").filter(Boolean);
