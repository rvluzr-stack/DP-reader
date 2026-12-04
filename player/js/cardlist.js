/* ============================================================================
 *  cardlist.js  -  LISTA DE CARTAS (CardID.xml)
 * ----------------------------------------------------------------------------
 *  O QUE É: Carrega o arquivo CardID.xml e usa os nomes dele para completar o campo "Card ID" (você digita parte do nome ou da raridade e a lista sugere o ID).
 *      Aceita o arquivo pelo botão "Load XML file" ou arrastado para dentro da caixa pontilhada.
 *  O QUE VOCÊ PODE MUDAR AQUI: A mensagem "XML Loaded" / "Invalid file" (em inglês) pode ser traduzida aqui.
 *  TRABALHA JUNTO COM: ScenePlayer.html (o campo Card ID e a caixa "Card list").
 * ============================================================================ */
//////////////////////////////////////////////////////////////////////
// Lista de cartas (CardID.xml)
//////////////////////////////////////////////////////////////////////
/*
 * showFading(areaId, text)
 * O QUE FAZ: Mostra uma palavrinha vermelha que aparece e some em 1 segundo dentro de uma caixa da página (usada para "XML Loaded" e "Invalid file").
 * PARÂMETROS: areaId = id da caixa. text = a mensagem.
 */
function showFading(areaId, text) {
	let area = byId(areaId);
	let newNode = document.createElement("span");
	newNode.setAttribute('class', 'fading');
	newNode.appendChild(document.createTextNode(text));
	area.appendChild(newNode);
	setTimeout( function() {
		if (newNode.parentNode) {
			newNode.parentNode.removeChild(newNode);
		}
	}, 1000);
}

/*
 * loadXml(files)
 * O QUE FAZ: Lê o arquivo CardID.xml e transforma cada <CardIDData CardID="..." CardName="..."> em uma sugestão da lista do campo Card ID.
 *      A mesma lista também alimenta a galeria da aba Cards (e é guardada na memória do navegador).
 * PARÂMETROS: files = a lista de arquivos escolhida (só o primeiro é usado).
 * QUANDO RODA: Quando você escolhe o arquivo no botão ou solta o arquivo na caixa.
 * DICA: O arquivo é lido como "text/html" de propósito: assim o navegador aceita o formato do XML do Noli sem reclamar.
 */
function loadXml(files) {
	var file = files[0];
	if (!file) {
		return;	// Você abriu a janela de escolher arquivo e cancelou
	}

	if (file.name.match(/\.xml$/)) {
		var reader = new FileReader();
		reader.readAsText(file);
		reader.onload = function() {
			var parser = new DOMParser();
			var xmlDoc = parser.parseFromString(reader.result,"text/html");
			//
			var cardListElement = byId("cardIDList");
			var htmlToInsert = "";
			var cardDataList = xmlDoc.getElementsByTagName("CardIDData");
			for(var indexCard = 0; indexCard < cardDataList.length; indexCard++) {
				htmlToInsert += "<option value='" + cardDataList[indexCard].getAttribute("CardID") + "'>" + cardDataList[indexCard].getAttribute("CardName") + "</option>";
			}
			cardListElement.innerHTML = htmlToInsert;
			// A mesma lista também alimenta a galeria de cartas (aba Cards)
			var pairs = [];
			for (var i = 0; i < cardDataList.length; i++) {
				pairs.push([cardDataList[i].getAttribute("CardID"), cardDataList[i].getAttribute("CardName")]);
			}
			setCardsFromPairs(pairs, "xml");
			showFading('xmlArea', "XML Loaded");
		};
	} else {
		showFading('xmlArea', "Invalid file");
	}
}

/*
 * dropHandlerFunction(e)
 * O QUE FAZ: Cuida do efeito visual da caixa de "arrastar e soltar": acende a borda quando você passa o arquivo por cima e apaga quando sai.
 */
function dropHandlerFunction(e) {
	e.preventDefault();
	e.stopPropagation();

	if(e.type == 'dragover' || e.type == 'dragenter') {
		e.currentTarget.classList.add('highlight');
	} else if(e.type == 'dragleave' || e.type == 'drop') {
		e.currentTarget.classList.remove('highlight');
	}
}

/*
 * dropXmlHandler(e)
 * O QUE FAZ: Quando você SOLTA o arquivo na caixa, apaga o brilho da borda e manda o arquivo para loadXml().
 */
function dropXmlHandler(e) {
	e.preventDefault();
	e.stopPropagation();
	e.currentTarget.classList.remove('highlight');
	loadXml(e.dataTransfer.files);
}

