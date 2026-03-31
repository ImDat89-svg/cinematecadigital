// Função para obter e ocultar a parte da URL antes da primeira barra
function ocultarParteURL() {
    // Obtém a URL atual
    var urlAtual = window.location.href;

    // Encontra a posição da primeira barra (/) após o "http://"
    var posicaoBarra = urlAtual.indexOf('/', 8); // Começa a busca após os primeiros 8 caracteres ("http://")

    // Se uma barra foi encontrada após os 8 primeiros caracteres
    if (posicaoBarra !== -1) {
        // Obtém a parte da URL antes da barra e concatena com uma barra falsa
        var urlOculta = urlAtual.substring(0, posicaoBarra) + "/";

        // Atualiza a URL exibida no navegador
        window.history.replaceState({}, document.title, urlOculta);
    }
}

// Chama a função para ocultar a parte da URL ao carregar a página
ocultarParteURL();
