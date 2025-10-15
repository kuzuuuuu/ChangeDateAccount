// TEST ULTRA-SIMPLE - Copiez dans la console Discord (Ctrl+Shift+I)
// Ce script remplace TOUTES les dates près de "Member Since"

// CHANGEZ CETTE DATE
const MA_DATE = "2015-01-01"; // Format: YYYY-MM-DD

// Formater
const d = new Date(MA_DATE);
const newDate = d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
});

console.log(`🎯 Nouvelle date: ${newDate}`);

// Trouver tous les éléments contenant "Member Since"
const elements = Array.from(document.querySelectorAll('*')).filter(el => 
    el.textContent && el.textContent.includes('Member Since')
);

console.log(`📍 Trouvé ${elements.length} éléments "Member Since"`);

let count = 0;

elements.forEach(el => {
    // Chercher les dates dans cet élément
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    
    while (node = walker.nextNode()) {
        const oldText = node.textContent;
        // Remplacer toute date au format "Sep 20, 2025"
        const newText = oldText.replace(/([A-Z][a-z]{2,})\s+(\d{1,2}),\s+(\d{4})/g, newDate);
        
        if (oldText !== newText) {
            node.textContent = newText;
            console.log(`✅ Changé: "${oldText}" → "${newText}"`);
            count++;
        }
    }
});

if (count > 0) {
    alert(`✅ ${count} date(s) changée(s) en ${newDate}!`);
} else {
    alert(`❌ Aucune date trouvée. Assurez-vous que "Member Since" est visible.`);
}
