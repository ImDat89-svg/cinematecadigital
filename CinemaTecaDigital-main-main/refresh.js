// Definindo o tempo limite em milissegundos (120 segundos = 120000 milissegundos)
const idleTimeout = 300000; // 5 minutos
const alertTimeout = 120000; // 2 minutos
let idleTimer, alertTimer;

function resetTimer() {
    // Limpar o temporizador se já estiver definido
    clearTimeout(idleTimer);
    clearTimeout(alertTimer);

    // Definir um novo temporizador para redirecionar para login.html após o tempo limite
    idleTimer = setTimeout(function() {
        window.location.href = 'index.html';
    }, idleTimeout);

    // Definir um temporizador para emitir um alerta após 2 minutos
    alertTimer = setTimeout(function() {
        // Mensagem do alerta
        var mensagem = "Você será desconectado em 3 minutos devido à inatividade.";

        // Exibir o alerta com SweetAlert2
        Swal.fire({
            title: 'Atenção',
            text: mensagem,
            icon: 'warning',
            confirmButtonText: 'OK',
            allowOutsideClick: false,
            allowEscapeKey: false,
            allowEnterKey: false
        });
    }, alertTimeout);
}

// Chamar a função resetTimer sempre que houver interação com o mouse ou teclado
document.addEventListener('mousemove', resetTimer);
document.addEventListener('keypress', resetTimer);

// Iniciar o temporizador quando a página carregar
resetTimer();
