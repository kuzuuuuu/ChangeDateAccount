// ========================================
// SCRIPT DE TEST POUR CHANGER LA DATE
// ========================================
// Copiez-collez ce code dans la console Discord (Ctrl+Shift+I)

// 1. CONFIGURATION - CHANGEZ CETTE DATE
const MA_DATE_PERSONNALISEE = "2015-01-01"; // Format: YYYY-MM-DD

// 2. Formater la date
const customDate = new Date(MA_DATE_PERSONNALISEE);
const formattedDate = customDate.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
});

console.log(`🎯 Date cible: ${formattedDate}`);

// 3. Récupérer votre ID utilisateur
const UserStore = BdApi.Webpack.getModule(m => m.getCurrentUser && m.getUser);
const currentUser = UserStore.getCurrentUser();
console.log(`👤 Votre ID: ${currentUser.id}`);

// 4. Trouver tous les nœuds de texte
const allTextNodes = [];
const walk = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    null,
    false
);

let node;
while (node = walk.nextNode()) {
    allTextNodes.push(node);
}

console.log(`📝 ${allTextNodes.length} nœuds de texte trouvés`);

// 5. Chercher et remplacer
let replaced = 0;
const datePattern = /([A-Z][a-z]{2,})\s+(\d{1,2}),\s+(\d{4})/;

allTextNodes.forEach(textNode => {
    // Chercher "Member Since" dans les parents
    let element = textNode.parentElement;
    let foundMemberSince = false;
    
    for (let i = 0; i < 15 && element; i++) {
        if (element.textContent && element.textContent.includes('Member Since')) {
            foundMemberSince = true;
            console.log(`✓ Trouvé "Member Since" au niveau ${i}`);
            break;
        }
        element = element.parentElement;
    }
    
    if (foundMemberSince && datePattern.test(textNode.textContent)) {
        // Vérifier que c'est votre profil
        let container = textNode.parentElement;
        let isMyProfile = false;
        
        for (let i = 0; i < 20 && container; i++) {
            const avatar = container.querySelector('img[src*="/avatars/"]');
            if (avatar && avatar.src) {
                const match = avatar.src.match(/\/avatars\/(\d+)\//);
                if (match) {
                    console.log(`🖼️ Avatar trouvé - ID: ${match[1]} (Vous: ${currentUser.id})`);
                    if (match[1] === currentUser.id) {
                        isMyProfile = true;
                        break;
                    }
                }
            }
            container = container.parentElement;
        }
        
        if (isMyProfile) {
            const oldText = textNode.textContent;
            textNode.textContent = textNode.textContent.replace(datePattern, formattedDate);
            
            if (oldText !== textNode.textContent) {
                console.log(`✅ REMPLACEMENT RÉUSSI!`);
                console.log(`   Avant: "${oldText}"`);
                console.log(`   Après: "${textNode.textContent}"`);
                replaced++;
            }
        } else {
            console.log(`⏭️ Pas votre profil, ignoré`);
        }
    }
});

// 6. Résultat
if (replaced > 0) {
    console.log(`\n🎉 SUCCÈS! ${replaced} date(s) remplacée(s) par ${formattedDate}`);
    alert(`✅ Date changée avec succès!\nNouvelle date: ${formattedDate}`);
} else {
    console.log(`\n⚠️ AUCUNE DATE REMPLACÉE`);
    console.log(`Vérifiez que:`);
    console.log(`1. Votre profil est bien ouvert`);
    console.log(`2. "Member Since" est visible à l'écran`);
    console.log(`3. Votre ID est correct: ${currentUser.id}`);
    alert(`⚠️ Aucune date trouvée à remplacer.\nOuvrez votre profil et réessayez.`);
}
