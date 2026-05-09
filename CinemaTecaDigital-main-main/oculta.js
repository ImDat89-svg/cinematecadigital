/**
 * Oculta a parte da URL após o domínio para uma estética mais limpa
 */
function simplifyURL() {
    try {
        const url = new URL(window.location.href);
        if (url.pathname !== '/' && url.pathname !== '/index.html') {
            window.history.replaceState({}, document.title, "/");
        }
    } catch (e) {
        console.error("Erro ao simplificar URL:", e);
    }
}

// Executa ao carregar
simplifyURL();
