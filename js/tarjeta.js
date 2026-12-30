// ===== tarjeta.js =====
// [CAMBIO 42] Tarjeta de viajero (pestaña Gastos): personaje, nombre, resumen de sus gastos e insignias.
// Solo lee datos que ya están cargados (gastos y Config): no guarda nada en el Sheet.

const BADGE_SLOTS = 8;                          // lugares en la fila de insignias
const EMPTY_BADGE_IMG = 'insignia_japon.png';   // base de la medalla vacía (el css la pone gris y tapa el dibujo)

let openCardTraveler = null; // 'p1' o 'p2' mientras la tarjeta está abierta

// Resumen de un viajero ('p1' o 'p2') en la moneda del balance.
// Usa las mismas reglas que renderExpenses (gastos.js): si cambia una, hay que cambiar la otra.
function travelerStats(who, cur) {
    let total = 0, count = 0, share = 0, unknown = 0;
    const byCategory = {};

    rawExpenses.forEach(exp => {
        const payer = whoPaid(exp.PagadoPor, p1Default(), p2Default());
        if (payer === null) { unknown++; return; } // pagador sin reconocer: no se cuenta

        const amount = expenseAmountIn(exp, cur);
        const split = exp.DivididoPor || 'both';
        if (split === 'p1_only' || split === 'p2_only') share += (split === who + '_only') ? amount : 0;
        else share += amount / 2;

        if (payer === who) {
            total += amount;
            count++;
            const cat = String(exp.Categoria || '').trim() || 'Sin categoría';
            byCategory[cat] = (byCategory[cat] || 0) + amount;
        }
    });

    const top = Object.entries(byCategory).sort((a, b) => b[1] - a[1])[0] || null;
    return { total, count, unknown, balance: total - share, topCategory: top ? top[0] : '', topAmount: top ? top[1] : 0 };
}

// Clave Insignias de Config ("Galapagos, Japon") -> [{ name, file }], sin repetidas y hasta 8.
// No importan las mayúsculas, los espacios ni los acentos.
function getBadges() {
    const seen = new Set();
    const badges = [];
    String(tripConfig.Insignias || '').split(',').forEach(raw => {
        const key = normName(raw).replace(/[^a-z0-9_-]/g, '');
        if (!key || seen.has(key)) return;
        seen.add(key);
        badges.push({ name: raw.trim(), file: `insignia_${key}.png` });
    });
    return badges.slice(0, BADGE_SLOTS);
}

// Dibuja un lugar de la fila: con insignia (a color) o vacío (medalla gris)
function buildBadgeSlot(badge) {
    const li = document.createElement('li');
    const img = document.createElement('img');
    li.className = 'insignia';
    const setEmpty = () => {
        li.classList.add('vacia');
        li.title = 'Lugar vacío';
        img.alt = 'Lugar vacío';
        img.onerror = null;
        img.src = EMPTY_BADGE_IMG;
    };
    if (badge) {
        li.title = badge.name;
        img.alt = badge.name;
        img.onerror = () => { // el nombre está en Config pero falta la imagen
            console.warn(`No se encontró ${badge.file}: el lugar queda vacío.`);
            setEmpty();
        };
        img.src = badge.file;
    } else {
        setEmpty();
    }
    li.appendChild(img);
    return li;
}

function renderTravelerCard() {
    if (!openCardTraveler) return;
    const who = openCardTraveler;
    const cur = balanceCurrency;
    const s = travelerStats(who, cur);
    const name = who === 'p1' ? p1Default() : p2Default();
    const set = (id, txt) => { document.getElementById(id).textContent = txt; };

    const img = document.getElementById('tarjeta-img');
    img.src = who === 'p1' ? 'viajero1.png' : 'viajero2.png';
    img.alt = `Personaje de ${name}`;

    set('tarjeta-nombre', name);
    set('tarjeta-total', formatMoney(s.total, cur));
    set('tarjeta-cantidad', String(s.count));
    set('tarjeta-categoria', s.topCategory || '—');
    set('tarjeta-categoria-monto', s.topCategory ? formatMoney(s.topAmount, cur) : '');

    // Saldo: igual que "Ajuste de Deudas" (las diferencias chicas cuentan como saldado)
    const minDiff = { JPY: 50, USD: 0.5, ARS: 500 }[cur];
    const saldo = document.getElementById('tarjeta-saldo');
    saldo.className = '';
    if (s.unknown > 0) {
        saldo.textContent = '⚠️ Sin calcular';
        set('tarjeta-saldo-nota', `Hay ${s.unknown} gasto(s) con un pagador que no se reconoce`);
    } else if (Math.abs(s.balance) < minDiff) {
        saldo.textContent = 'Cuentas saldadas';
        set('tarjeta-saldo-nota', '');
    } else {
        const favor = s.balance > 0;
        saldo.textContent = (favor ? '+' : '−') + formatMoney(Math.abs(s.balance), cur);
        saldo.className = favor ? 'a-favor' : 'en-contra';
        set('tarjeta-saldo-nota', favor ? 'A favor (le deben)' : 'En contra (debe)');
    }

    const badges = getBadges();
    const list = document.getElementById('tarjeta-insignias');
    list.replaceChildren(...Array.from({ length: BADGE_SLOTS }, (_, i) => buildBadgeSlot(badges[i])));
}

function openTravelerCard(who) {
    openCardTraveler = who;
    renderTravelerCard();
    document.getElementById('tarjetaModal').style.display = 'flex';
}

function closeTravelerCard() {
    openCardTraveler = null;
    closeModal('tarjetaModal');
}
