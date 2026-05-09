// Configuração do Firebase
// NOTA: Em um ambiente de produção real com um bundler (como Vite ou Webpack), 
// estas chaves seriam movidas para um arquivo .env
const firebaseConfig = {
    apiKey: window.FIREBASE_API_KEY || "AIzaSyCFYKp0jB96CQ-zyNKdzeqr5X3tobj_uaY",
    authDomain: "cinematecadigital-3f34c.firebaseapp.com",
    projectId: "cinematecadigital-3f34c",
    storageBucket: "cinematecadigital-3f34c.appspot.com",
    messagingSenderId: "1041772365435",
    appId: "1:1041772365435:web:88ffe2cca212d90d0e84de",
    measurementId: "G-2J0VZJH5YK"
};

// Inicializa o Firebase
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.firestore();

/**
 * Realiza o login do usuário
 */
function login() {
    const nick = document.getElementById('loginNick').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!nick || !password) {
        Swal.fire({ icon: 'warning', title: 'Atenção', text: 'Preencha todos os campos.' });
        return;
    }

    db.collection('users').where('nick', '==', nick).get()
        .then((querySnapshot) => {
            if (querySnapshot.empty) {
                Swal.fire({ icon: 'error', title: 'Erro', text: 'Nick não encontrado.' });
            } else {
                querySnapshot.forEach((doc) => {
                    const email = doc.data().email;
                    firebase.auth().signInWithEmailAndPassword(email, password)
                        .then(() => {
                            Swal.fire({
                                icon: 'success',
                                title: 'Login bem-sucedido!',
                                showConfirmButton: false,
                                timer: 1500
                            }).then(() => {
                                window.location.href = 'home.html';
                            });
                        })
                        .catch((error) => {
                            Swal.fire({ icon: 'error', title: 'Erro de Login', text: error.message });
                        });
                });
            }
        })
        .catch((error) => {
            console.error("Erro ao buscar usuário:", error);
            Swal.fire({ icon: 'error', title: 'Erro', text: 'Ocorreu um erro ao processar o login.' });
        });
}

/**
 * Realiza o cadastro do usuário
 */
function register() {
    const nick = document.getElementById('registerNick').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;

    if (!nick || !email || !password) {
        Swal.fire({ icon: 'warning', title: 'Atenção', text: 'Preencha todos os campos.' });
        return;
    }

    firebase.auth().createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
            return db.collection('users').add({
                uid: userCredential.user.uid,
                nick: nick,
                email: email,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        })
        .then(() => {
            Swal.fire({
                icon: 'success',
                title: 'Cadastro bem-sucedido!',
                text: 'Agora você pode fazer login.',
                showConfirmButton: true
            });
        })
        .catch((error) => {
            console.error("Erro no cadastro:", error);
            Swal.fire({ icon: 'error', title: 'Erro no Cadastro', text: error.message });
        });
}
