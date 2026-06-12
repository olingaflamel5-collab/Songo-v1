// ============================================
// ÉTAT DU JEU
// ============================================
let plateau = {
    nord: [0, 5, 5, 5, 5, 5, 5, 5],
    sud:  [0, 5, 5, 5, 5, 5, 5, 5]
};
let scores = { nord: 0, sud: 0 };
let tourActuel = 'sud';
let gameOver = false;
let animationEnCours = false;
let modeJeu = '2joueurs'; // '2joueurs' ou 'ordi'
let niveauIA = 'facile';
let roleJoueur = 'sud'; // Le joueur humain joue toujours SUD

// ============================================
// SÉLECTION MODE
// ============================================
function demarrerMode(mode) {
    if (mode === '2joueurs') {
        modeJeu = '2joueurs';
        document.getElementById('ecran-mode').style.display = 'none';
        document.getElementById('app').style.display = 'block';
        initialiser();
    } else {
        document.getElementById('choix-niveau').style.display = 'block';
    }
}

function demarrerOrdi(niveau) {
    modeJeu = 'ordi';
    niveauIA = niveau;
    roleJoueur = 'sud';
    document.getElementById('ecran-mode').style.display = 'none';
    document.getElementById('app').style.display = 'block';
    initialiser();
}

// ============================================
// INITIALISATION
// ============================================
function initialiser() {
    plateau = {
        nord: [0, 5, 5, 5, 5, 5, 5, 5],
        sud:  [0, 5, 5, 5, 5, 5, 5, 5]
    };
    scores = { nord: 0, sud: 0 };
    tourActuel = 'sud';
    gameOver = false;
    animationEnCours = false;
    afficher();
    if (modeJeu === 'ordi') {
        setMessage('🎮 Tu joues SUD — À toi de commencer !');
    } else {
        setMessage('Tour du joueur SUD');
    }
}

// ============================================
// AFFICHAGE GRAINES VISUELLES
// ============================================
function afficherGraines(caseId, nombre) {
    const el = document.getElementById(caseId);
    if (!el) return;
    let container = el.querySelector('.graines-container');
    if (!container) {
        container = document.createElement('div');
        container.classList.add('graines-container');
        el.appendChild(container);
    }
    container.innerHTML = '';
    for (let i = 0; i < nombre; i++) {
        const g = document.createElement('div');
        g.classList.add('graine');
        container.appendChild(g);
    }
}

function afficher() {
    for (let i = 1; i <= 7; i++) {
        afficherGraines(`nord-${i}`, plateau.nord[i]);
        afficherGraines(`sud-${i}`, plateau.sud[i]);
    }
    document.getElementById('cap-nord').textContent = scores.nord;
    document.getElementById('cap-sud').textContent = scores.sud;

    for (let i = 1; i <= 7; i++) {
        const caseNord = document.getElementById(`nord-${i}`);
        const caseSud = document.getElementById(`sud-${i}`);
        caseNord.classList.remove('inactive');
        caseSud.classList.remove('inactive');

        if (tourActuel === 'nord') {
            if (plateau.nord[i] === 0) caseNord.classList.add('inactive');
            caseSud.classList.add('inactive');
        } else {
            if (plateau.sud[i] === 0) caseSud.classList.add('inactive');
            caseNord.classList.add('inactive');
        }

        // En mode ordi, bloquer les cases adversaires du joueur humain
        if (modeJeu === 'ordi' && tourActuel === 'nord') {
            caseNord.classList.add('inactive');
            caseSud.classList.add('inactive');
        }
    }
}

function setMessage(msg) {
    document.getElementById('message').textContent = msg;
}

// ============================================
// HIGHLIGHT + PAUSE
// ============================================
function highlightCase(camp, pos) {
    document.querySelectorAll('.case').forEach(c => c.classList.remove('highlight'));
    const el = document.getElementById(`${camp}-${pos}`);
    if (el) el.classList.add('highlight');
}

function pause(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// ============================================
// JOUER (Humain)
// ============================================
async function jouer(camp, caseNum) {
    if (gameOver) return;
    if (animationEnCours) return;

    // Mode ordi : bloquer si c'est le tour de l'IA
    if (modeJeu === 'ordi' && tourActuel !== roleJoueur) {
        setMessage('⏳ L\'IA réfléchit...');
        return;
    }

    if (camp !== tourActuel) {
        setMessage(`Ce n'est pas ton tour ! C'est le tour de ${tourActuel.toUpperCase()}`);
        return;
    }
    if (plateau[camp][caseNum] === 0) {
        setMessage('Cette case est vide !');
        return;
    }

    animationEnCours = true;
    await executerCoup(camp, caseNum);
    animationEnCours = false;

    if (gameOver) return;

    // Si mode ordi et c'est maintenant le tour de l'IA
    if (modeJeu === 'ordi' && tourActuel === 'nord') {
        await pause(800);
        await coupIA();
    }
}

// ============================================
// EXÉCUTER UN COUP
// ============================================
async function executerCoup(camp, caseNum) {
    let graines = plateau[camp][caseNum];
    plateau[camp][caseNum] = 0;
    afficherGraines(`${camp}-${caseNum}`, 0);
    setMessage(`Distribution de ${graines} graine(s)...`);

    let { campFinal, posFinal } = await distribuerAvecAnimation(camp, caseNum, graines, camp);

    let adversaire = camp === 'nord' ? 'sud' : 'nord';
    let recolte = recolter(adversaire);
    scores[camp] += recolte;

    if (recolte > 0) {
        setMessage(`🌾 Récolte de ${recolte} graine(s) !`);
        await pause(600);
    }

    if (verifierFin()) return;

    tourActuel = adversaire;
    afficher();

    if (modeJeu === 'ordi') {
        if (tourActuel === roleJoueur) {
            setMessage('🎮 À toi de jouer !');
        } else {
            setMessage('🤖 L\'IA réfléchit...');
        }
    } else {
        setMessage(`Tour du joueur ${tourActuel.toUpperCase()}`);
    }
}

// ============================================
// COUP DE L'IA
// ============================================
async function coupIA() {
    if (gameOver) return;
    animationEnCours = true;
    setMessage('🤖 L\'IA réfléchit...');
    await pause(1000);

    let caseChoisie = 0;

    if (niveauIA === 'facile') {
        caseChoisie = iaFacile();
    } else if (niveauIA === 'moyen') {
        caseChoisie = iaMoyen();
    } else {
        caseChoisie = iaDifficile();
    }

    if (caseChoisie > 0) {
        await executerCoup('nord', caseChoisie);
    }

    animationEnCours = false;
}

// ============================================
// IA FACILE (aléatoire)
// ============================================
function iaFacile() {
    let casesDisponibles = [];
    for (let i = 1; i <= 7; i++) {
        if (plateau.nord[i] > 0) casesDisponibles.push(i);
    }
    return casesDisponibles[Math.floor(Math.random() * casesDisponibles.length)];
}

// ============================================
// IA MOYEN (meilleure récolte immédiate)
// ============================================
function iaMoyen() {
    let meilleurCase = 0;
    let meilleureRecolte = -1;

    for (let i = 1; i <= 7; i++) {
        if (plateau.nord[i] === 0) continue;
        let simulation = simulerCoup('nord', i);
        if (simulation.recolte > meilleureRecolte) {
            meilleureRecolte = simulation.recolte;
            meilleurCase = i;
        }
    }
    return meilleurCase > 0 ? meilleurCase : iaFacile();
}

// ============================================
// IA DIFFICILE (minimax simplifié)
// ============================================
function iaDifficile() {
    let meilleurCase = 0;
    let meilleurScore = -Infinity;

    for (let i = 1; i <= 7; i++) {
        if (plateau.nord[i] === 0) continue;
        let simulation = simulerCoup('nord', i);
        // Score = récolte immédiate - meilleure récolte adverse possible
        let scoreAdverse = meilleureRecolteAdverse(simulation.plateau);
        let score = simulation.recolte * 2 - scoreAdverse;
        if (score > meilleurScore) {
            meilleurScore = score;
            meilleurCase = i;
        }
    }
    return meilleurCase > 0 ? meilleurCase : iaFacile();
}

function meilleureRecolteAdverse(plateauSim) {
    let max = 0;
    for (let i = 1; i <= 7; i++) {
        if (plateauSim.sud[i] === 0) continue;
        let sim = simulerCoupSurPlateau(plateauSim, 'sud', i);
        if (sim.recolte > max) max = sim.recolte;
    }
    return max;
}

// ============================================
// SIMULATION D'UN COUP
// ============================================
function simulerCoup(camp, caseNum) {
    let plateauCopie = {
        nord: [...plateau.nord],
        sud: [...plateau.sud]
    };
    return simulerCoupSurPlateau(plateauCopie, camp, caseNum);
}

function simulerCoupSurPlateau(plat, camp, caseNum) {
    let p = { nord: [...plat.nord], sud: [...plat.sud] };
    let graines = p[camp][caseNum];
    p[camp][caseNum] = 0;
    let adversaire = camp === 'nord' ? 'sud' : 'nord';
    let campActuel = camp;
    let pos = caseNum;
    let sauterOrigine = graines > 13;

    while (graines > 0) {
        if (campActuel === camp) {
            if (pos > 1) pos--;
            else { campActuel = adversaire; pos = 1; }
        } else {
            if (pos < 7) pos++;
            else { campActuel = camp; pos = 7; }
        }
        if (sauterOrigine && campActuel === camp && pos === caseNum) {
            if (campActuel === camp) {
                if (pos > 1) pos--;
                else { campActuel = adversaire; pos = 1; }
            }
        }
        p[campActuel][pos]++;
        graines--;
    }

    let recolte = 0;
    if (campActuel === adversaire) {
        let total = p[adversaire].reduce((a, b) => a + b, 0);
        for (let x = 7; x >= 2; x--) {
            let g = p[adversaire][x];
            if (g >= 2 && g <= 4) {
                if (total - g <= 0) break;
                recolte += g;
                total -= g;
                p[adversaire][x] = 0;
            } else break;
        }
    }
    return { recolte, plateau: p };
}

// ============================================
// DISTRIBUTION AVEC ANIMATION
// ============================================
async function distribuerAvecAnimation(campDepart, caseDepart, graines, joueur) {
    let campActuel = campDepart;
    let pos = caseDepart;
    let origineCamp = campDepart;
    let originePos = caseDepart;
    let sauterOrigine = graines > 13;
    let adversaire = joueur === 'nord' ? 'sud' : 'nord';

    while (graines > 0) {
        if (campActuel === joueur) {
            if (pos > 1) pos--;
            else { campActuel = adversaire; pos = 1; }
        } else {
            if (pos < 7) pos++;
            else { campActuel = joueur; pos = 7; }
        }
        if (sauterOrigine && campActuel === origineCamp && pos === originePos) {
            if (campActuel === joueur) {
                if (pos > 1) pos--;
                else { campActuel = adversaire; pos = 1; }
            } else {
                if (pos < 7) pos++;
                else { campActuel = joueur; pos = 7; }
            }
        }
        plateau[campActuel][pos]++;
        graines--;
        afficherGraines(`${campActuel}-${pos}`, plateau[campActuel][pos]);
        highlightCase(campActuel, pos);
        await pause(300);
    }
    document.querySelectorAll('.case').forEach(c => c.classList.remove('highlight'));
    return { campFinal: campActuel, posFinal: pos };
}

// ============================================
// RÉCOLTES
// ============================================
function recolter(adversaire) {
    let total = 0;
    let grainesTotales = plateau[adversaire].reduce((a, b) => a + b, 0);
    for (let pos = 7; pos >= 2; pos--) {
        let g = plateau[adversaire][pos];
        if (g >= 2 && g <= 4) {
            if (grainesTotales - g <= 0) break;
            total += g;
            grainesTotales -= g;
            plateau[adversaire][pos] = 0;
        } else break;
    }
    return total;
}

// ============================================
// FIN DE PARTIE
// ============================================
function verifierFin() {
    let totalNord = plateau.nord.reduce((a, b) => a + b, 0);
    let totalSud = plateau.sud.reduce((a, b) => a + b, 0);
    let total = totalNord + totalSud;

    if (total < 10) {
        scores.nord += totalNord;
        scores.sud += totalSud;
        plateau.nord = [0,0,0,0,0,0,0,0];
        plateau.sud = [0,0,0,0,0,0,0,0];
        afficher();
        annoncerVainqueur();
        return true;
    }
    if (scores.nord >= 40 || scores.sud >= 40) {
        afficher();
        annoncerVainqueur();
        return true;
    }
    return false;
}

function annoncerVainqueur() {
    gameOver = true;
    document.querySelectorAll('.case').forEach(c => c.classList.add('inactive'));
    if (modeJeu === 'ordi') {
        if (scores.sud > scores.nord) {
            setMessage(`🏆 Tu gagnes ! (${scores.sud} vs ${scores.nord})`);
        } else if (scores.nord > scores.sud) {
            setMessage(`🤖 L'IA gagne ! (${scores.nord} vs ${scores.sud})`);
        } else {
            setMessage(`🤝 Match nul ! (${scores.nord} - ${scores.sud})`);
        }
    } else {
        if (scores.nord > scores.sud) {
            setMessage(`🏆 NORD gagne ! (${scores.nord} vs ${scores.sud})`);
        } else if (scores.sud > scores.nord) {
            setMessage(`🏆 SUD gagne ! (${scores.sud} vs ${scores.nord})`);
        } else {
            setMessage(`🤝 Match nul ! (${scores.nord} - ${scores.sud})`);
        }
    }
}

// ============================================
// RÈGLES DU JEU
// ============================================
function afficherRegles() {
    document.getElementById('modal-regles').style.display = 'flex';
}

function fermerRegles() {
    document.getElementById('modal-regles').style.display = 'none';
}

document.getElementById('modal-regles').addEventListener('click', function(e) {
    if (e.target === this) fermerRegles();
});