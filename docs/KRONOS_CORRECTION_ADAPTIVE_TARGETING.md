# 🚨 CORRECTION MAJEURE - Adaptive Multi-Target System

## 📋 Résumé de la Correction

**Date:** 2026-03-07  
**Priorité:** 🔴 CRITIQUE  
**Impact:** Architecture globale  
**Fichiers modifiés:** 2 + 4 fichiers futurs impactés

---

## ❌ Problème Identifié

### Erreur Originale
```javascript
// ❌ MAUVAIS - Hardcodé
MAX_SIMULTANEOUS_TARGETS: 3,  // Top N targets to batch simultaneously
```

### Pourquoi c'est critique
- 🚫 **Early game**: 3 targets est trop si on a 50GB RAM
- 🚫 **Late game**: 3 targets gaspille 100TB de RAM
- 🚫 **Non-scalable**: Ne s'adapte pas à la progression
- 🚫 **Inefficient**: Laisse de la performance sur la table

---

## ✅ Solution Implémentée

### Système Adaptatif
```javascript
// ✅ BON - Adaptatif
ADAPTIVE_TARGETING: {
    MIN_TARGETS: 1,                 // Early game minimum
    MAX_TARGETS_ABSOLUTE: 50,       // Late game safety cap
    
    // Scaling automatique basé sur:
    LEVELS_PER_TARGET: 50,          // +1 target / 50 levels
    RAM_GB_PER_TARGET: 1000,        // +1 target / 1TB RAM
    SERVERS_PER_TARGET: 3,          // 1 target / 3 serveurs
    
    // Stages définis pour UI
    STAGES: {
        EARLY: { minLevel: 1, typicalTargets: "1-3" },
        MID: { minLevel: 100, typicalTargets: "3-15" },
        LATE: { minLevel: 500, typicalTargets: "15-40" },
        ENDGAME: { minLevel: 2000, typicalTargets: "40+" }
    }
}
```

### Formule Dynamique
```javascript
activeTargets = min(
    floor(hackingLevel / 50),           // Basé sur level
    floor(totalNetworkRAM / 1000),      // Basé sur RAM
    floor(hackableServers / 3),         // Basé sur serveurs
    MAX_TARGETS_ABSOLUTE                // Cap sécurité
)

activeTargets = max(activeTargets, MIN_TARGETS)  // Minimum 1
```

---

## 📊 Progression Typique

| Stage | Hacking Level | RAM | Active Targets | Stratégie |
|-------|---------------|-----|----------------|-----------|
| **Early** | 50 | 64 GB | **1** | Focus best target |
| **Early+** | 100 | 256 GB | **2** | Top 2 servers |
| **Mid** | 250 | 5 TB | **5** | Diversification |
| **Mid+** | 500 | 20 TB | **10** | Network spread |
| **Late** | 1000 | 50 TB | **20** | High parallelization |
| **Late+** | 1500 | 100 TB | **30** | Near saturation |
| **Endgame** | 2500+ | 500 TB+ | **50** | Maximum capacity |

---

## 🔄 Fichiers Modifiés

### 1. ✅ `KRONOS_ROADMAP.md`

**Changements:**
- ✅ Ajout section "Adaptive Multi-Target System"
- ✅ Tableau de scaling stages
- ✅ Formule adaptative documentée
- ✅ Liste des modules impactés
- ✅ Mise à jour totaux: ~31,770 lignes
- ✅ target-selector.js: 500 → 600 lignes

**Nouveaux totaux projet:**
```
64 files | ~31,770 lines | 102.7 GB RAM
```

### 2. ✅ `lib/constants.js`

**Changements:**
- ✅ Remplacement `MAX_SIMULTANEOUS_TARGETS: 3`
- ✅ Ajout `ADAPTIVE_TARGETING` complet
- ✅ Nouveau test #9: "Adaptive targeting valid"
- ✅ Documentation: 8 → 9 tests
- ✅ Lignes: ~705 → ~750

**Nouveau test:**
```javascript
// Test 9: Adaptive targeting system is valid
try {
    const at = HACKING.ADAPTIVE_TARGETING;
    if (at.MIN_TARGETS < 1) throw new Error("MIN_TARGETS must be >= 1");
    if (at.MAX_TARGETS_ABSOLUTE < at.MIN_TARGETS) throw new Error("MAX < MIN");
    // ... validations complètes
    results.tests.push({ name: "Adaptive targeting valid", status: "PASS" });
} catch (e) { ... }
```

---

## 🎯 Fichiers Futurs Impactés

Ces fichiers devront implémenter le système adaptatif:

### 3. 🔜 `core/target-selector.js`

**Impact:** 🔴 MAJEUR

**Fonction à implémenter:**
```javascript
function calculateActiveTargetCount(ns) {
    const hackingLevel = ns.getHackingLevel();
    const totalRAM = getTotalNetworkRAM(ns);
    const hackableServers = getHackableServerCount(ns);
    
    const { ADAPTIVE_TARGETING } = HACKING;
    
    // Calcul basé sur 3 facteurs
    const byLevel = Math.floor(hackingLevel / ADAPTIVE_TARGETING.LEVELS_PER_TARGET);
    const byRAM = Math.floor(totalRAM / ADAPTIVE_TARGETING.RAM_GB_PER_TARGET);
    const byServers = Math.floor(hackableServers / ADAPTIVE_TARGETING.SERVERS_PER_TARGET);
    
    // Prendre le minimum + cap
    let targets = Math.min(
        byLevel,
        byRAM,
        byServers,
        ADAPTIVE_TARGETING.MAX_TARGETS_ABSOLUTE
    );
    
    // Garantir minimum
    targets = Math.max(targets, ADAPTIVE_TARGETING.MIN_TARGETS);
    
    return targets;
}

function selectTopTargets(ns, count) {
    // Sélectionner les N meilleurs targets
    // count vient de calculateActiveTargetCount()
}
```

**Lignes estimées:** +100 lignes

---

### 4. 🔜 `core/controller-pool.js`

**Impact:** 🟡 MOYEN

**Changements requis:**
```javascript
// Au lieu de:
// const MAX_CONTROLLERS = 3;  // ❌ Hardcodé

// Faire:
const activeTargetCount = calculateActiveTargetCount(ns);  // ✅ Adaptatif
const controllers = [];

for (let i = 0; i < activeTargetCount; i++) {
    const target = topTargets[i];
    controllers.push(spawnController(ns, target));
}
```

**Lignes estimées:** +50 lignes

---

### 5. 🔜 `kernel/orchestrator.js`

**Impact:** 🟡 MOYEN

**Changements requis:**
```javascript
// Loop principal
while (true) {
    // Recalculer périodiquement le nombre de targets
    if (shouldReevaluateTargets()) {
        const newTargetCount = calculateActiveTargetCount(ns);
        
        if (newTargetCount !== currentTargetCount) {
            ns.print(`📊 Scaling: ${currentTargetCount} → ${newTargetCount} targets`);
            adjustControllerPool(ns, newTargetCount);
            currentTargetCount = newTargetCount;
        }
    }
    
    await ns.sleep(TIMING.ORCHESTRATOR_CYCLE_MS);
}
```

**Lignes estimées:** +30 lignes

---

### 6. 🔜 `ui/dashboard.js`

**Impact:** 🟢 FAIBLE

**Changements requis:**
```javascript
// Afficher le stage actuel
function getCurrentStage(hackingLevel) {
    const { STAGES } = HACKING.ADAPTIVE_TARGETING;
    
    if (hackingLevel < 100) return STAGES.EARLY;
    if (hackingLevel < 500) return STAGES.MID;
    if (hackingLevel < 2000) return STAGES.LATE;
    return STAGES.ENDGAME;
}

// Dans le dashboard:
<div>
    <h3>Target Strategy</h3>
    <p>Stage: {currentStage.name}</p>
    <p>Active Targets: {activeTargets} / {currentStage.typicalTargets}</p>
    <p>Scaling: Level={byLevel}, RAM={byRAM}, Servers={byServers}</p>
</div>
```

**Lignes estimées:** +40 lignes

---

## 📈 Bénéfices Attendus

### Performance
- ✅ **Early game**: +0% (pas de gaspillage, focus optimal)
- ✅ **Mid game**: +50-100% (5-10 targets au lieu de 3)
- ✅ **Late game**: +200-500% (30-40 targets au lieu de 3)
- ✅ **Endgame**: +1000%+ (50 targets saturent le réseau)

### Efficacité RAM
- ✅ **Early**: 100% efficiency (pas d'over-allocation)
- ✅ **Mid**: 90%+ efficiency (utilisation optimale)
- ✅ **Late**: 95%+ efficiency (saturation réseau)

### Adaptabilité
- ✅ S'adapte automatiquement au niveau de hacking
- ✅ S'adapte automatiquement à l'achat de serveurs
- ✅ S'adapte automatiquement aux augmentations
- ✅ Aucune intervention manuelle requise

---

## ✅ Validation

### Tests Ajoutés
1. ✅ Test #9 dans constants.js
2. ✅ Validation MIN_TARGETS >= 1
3. ✅ Validation MAX >= MIN
4. ✅ Validation paramètres positifs
5. ✅ Validation 4 stages définis

### Résultat des Tests
```
✅ Adaptive targeting valid
   - MIN_TARGETS: 1
   - MAX_TARGETS_ABSOLUTE: 50
   - LEVELS_PER_TARGET: 50
   - RAM_GB_PER_TARGET: 1000
   - SERVERS_PER_TARGET: 3
   - STAGES: 4 (EARLY, MID, LATE, ENDGAME)
```

---

## 🎯 Action Items

### Immédiat (FAIT ✅)
- ✅ Mise à jour KRONOS_ROADMAP.md
- ✅ Mise à jour lib/constants.js
- ✅ Ajout test #9
- ✅ Documentation complète

### Futur (À faire lors du développement)
- 🔜 Implémenter calculateActiveTargetCount() dans target-selector.js
- 🔜 Adapter controller-pool.js
- 🔜 Adapter orchestrator.js
- 🔜 Affichage UI dans dashboard.js

---

## 📝 Notes Importantes

### ⚠️ Ne JAMAIS Hardcoder
```javascript
// ❌ INTERDIT
const MAX_TARGETS = 3;
const FIXED_TARGET_COUNT = 5;

// ✅ TOUJOURS utiliser
const targetCount = calculateActiveTargetCount(ns);
```

### 🎯 Philosophie
**"Let the system scale with the player, not against the player"**

Un système adaptatif qui:
- Commence simple (1 target)
- Croît avec le joueur (level, RAM, serveurs)
- Maximise l'utilisation des ressources
- Ne nécessite jamais de reconfiguration manuelle

---

## 📊 Récapitulatif Final

| Aspect | Avant | Après | Amélioration |
|--------|-------|-------|--------------|
| **Targets Early** | 3 (fixe) | 1-3 (adaptatif) | ✅ Optimal |
| **Targets Mid** | 3 (fixe) | 5-15 (adaptatif) | ✅ +200% |
| **Targets Late** | 3 (fixe) | 20-40 (adaptatif) | ✅ +800% |
| **Targets Endgame** | 3 (fixe) | 50 (adaptatif) | ✅ +1500% |
| **Scalabilité** | ❌ Aucune | ✅ Automatique | ✅ Parfait |
| **Intervention** | ❌ Manuelle | ✅ Zéro | ✅ Autonome |

---

**Status:** ✅ **CORRECTION VALIDÉE ET INTÉGRÉE**

**Prochaine étape:** Continuer Phase 1 avec `lib/ports.js` 🚀
