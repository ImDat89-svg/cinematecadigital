/**
 * Gerenciamento de sessão e inatividade
 */
const IDLE_TIMEOUT = 5 * 60 * 1000; // 5 minutos
const ALERT_BEFORE = 2 * 60 * 1000; // Alerta após 2 minutos de inatividade
let idleTimer, alertTimer;

function resetSessionTimers() {
    clearTimeout(idleTimer);
    clearTimeout(alertTimer);

    // Timer para logout automático
    idleTimer = setTimeout(() => {
        window.location.href = 'index.html';
    }, IDLE_TIMEOUT);

    // Timer para o alerta de aviso
    alertTimer = setTimeout(() => {
        Swal.fire({
            title: 'Sessão Expirando',
            text: "Você será desconectado em breve devido à inatividade. Deseja continuar?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sim, continuar',
            cancelButtonText: 'Sair agora',
            allowOutsideClick: false
        }).then((result) => {
            if (result.isConfirmed) {
                resetSessionTimers();
            } else if (result.isDismissed && result.dismiss === Swal.DismissReason.cancel) {
                window.location.href = 'index.html';
            }
        });
    }, ALERT_BEFORE);
}

// Listeners para atividade do usuário
['mousemove', 'mousedown', 'keypress', 'touchstart', 'scroll'].forEach(event => {
    document.addEventListener(event, resetSessionTimers, { passive: true });
});

// Inicializa os timers
resetSessionTimers();
