// electron.js - À placer dans le dossier racine de exemple_react
const { app, BrowserWindow } = require('electron');
const path = require('path');
const { exec } = require('child_process');

let mainWindow;

// Fonction pour attendre que le serveur React soit prêt
function waitForReactServer(callback, attempt = 0) {
    const http = require('http');
    const maxAttempts = 30; // 30 secondes max
    
    http.get('http://localhost:3000', (res) => {
        if (res.statusCode === 200) {
            callback();
        } else {
            retry();
        }
    }).on('error', () => {
        retry();
    });
    
    function retry() {
        if (attempt < maxAttempts) {
            setTimeout(() => waitForReactServer(callback, attempt + 1), 1000);
        } else {
            console.error("Le serveur React ne répond pas après 30 secondes");
            callback(); // On tente quand même
        }
    }
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1280,
        height: 800,
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true,
            webSecurity: true
        },
        icon: path.join(__dirname, 'favicon.ico'),
        titleBarStyle: 'hidden',
        show: false, // Cacher jusqu'au chargement complet
        backgroundColor: '#ffffff'
    });

    // Version plus explicite
    const isDevelopment = process.env.NODE_ENV === 'development' || !app.isPackaged;
    
    if (isDevelopment) {
        // En développement, attendre que le serveur soit prêt
        console.log("Mode développement - Attente du serveur React sur http://localhost:3000");
        
        waitForReactServer(() => {
            mainWindow.loadURL('http://localhost:3000').catch(err => {
                console.error("Erreur de chargement:", err);
                // Fallback: charger un fichier HTML d'erreur
                mainWindow.loadURL(`data:text/html,
                    <html>
                        <body style="display:flex;justify-content:center;align-items:center;height:100vh;font-family:sans-serif;">
                            <div>
                                <h1>⚠️ Erreur de connexion</h1>
                                <p>Le serveur React n'est pas accessible sur http://localhost:3000</p>
                                <p>Assurez-vous que "npm start" est bien lancé dans un autre terminal</p>
                            </div>
                        </body>
                    </html>
                `);
            });
            mainWindow.show();
        });
        
        // Ouvrir les DevTools automatiquement
        mainWindow.webContents.openDevTools();
    } else {
        // En production, charger le build
        mainWindow.loadFile(path.join(__dirname, 'build', 'index.html'))
            .then(() => mainWindow.show())
            .catch(err => {
                console.error("Erreur de chargement du build:", err);
                mainWindow.loadFile(path.join(__dirname, 'public', 'index.html'))
                    .then(() => mainWindow.show())
                    .catch(console.error);
            });
    }

    mainWindow.on('closed', () => { 
        mainWindow = null; 
    });
    
    // Gérer les erreurs de chargement
    mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
        console.error(`Échec de chargement: ${errorCode} - ${errorDescription}`);
        if (isDevelopment) {
            setTimeout(() => {
                mainWindow.loadURL('http://localhost:3000').catch(console.error);
            }, 2000);
        }
    });
}

// Attendre que l'application soit prête
app.whenReady().then(() => {
    createWindow();
});

// Quitter quand toutes les fenêtres sont fermées (sauf sur macOS)
app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});

app.on('activate', () => {
    if (mainWindow === null) {
        createWindow();
    }
});