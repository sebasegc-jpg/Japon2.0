// ===== gastos.js =====
// Pestaña Gastos: viajeros, conversor ¥ / USD / ARS, balance y registro de gastos.
// [CAMBIO 12] Tres monedas: cada gasto guarda Monto_JPY, Monto_Dlr y Monto_ARS
// (convertidos con la cotización del día en que se cargó) y la Moneda original.
// El balance se muestra en la moneda elegida en el desplegable.
// [CAMBIO 16] Editar y borrar usan la columna ID (fila exacta, aunque haya conceptos repetidos).
// [CAMBIO 19] Los nombres de los viajeros se guardan en la pestaña Config del Sheet.
// [CAMBIO 28] Nombres a prueba de errores: comparación flexible, y los gastos con un pagador
//             que no se reconoce no se cuentan (se marcan con ⚠️ en vez de generar una deuda falsa).

const CURRENCIES = ['JPY', 'USD', 'ARS'];
const SHEET_COL = { JPY: 'Monto_JPY', USD: 'Monto_Dlr', ARS: 'Monto_ARS' };

let editingExpenseID = '';  // [CAMBIO 16] ID del gasto que se está editando ('' = gasto nuevo)
let pendingSheetNames = []; // [CAMBIO 28] los dos nombres encontrados en el Sheet, para el botón "Usar X e Y"
// [CAMBIO 30] Nombres genéricos por defecto (se asignan desde Config o con el botón 👤)
function p1Default() { return traveler1 || "Usuario 1"; }
function p2Default() { return traveler2 || "Usuario 2"; }

// ---------- [CAMBIO 28] Reconocer a quién pagó ----------

// Nombre "normalizado": sin espacios de más, en minúsculas y sin acentos.
// Así "Sebas", "sebas " y "SEBAS" son la misma persona.
function normName(s) {
    return String(s || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Devuelve 'p1', 'p2' o null (si el nombre no coincide con ningún viajero)
function whoPaid(payer, p1Name, p2Name) {
    const n = normName(payer);
    if (n === 'p1' || (n !== '' && n === normName(p1Name))) return 'p1';
    if (n === 'p2' || (n !== '' && n === normName(p2Name))) return 'p2';
    return null;
}

// Botón "Usar X e Y": toma los dos nombres que aparecen en los gastos como viajeros
// y los guarda en este dispositivo y en Config (para todos).
async function adoptSheetNames() {
    if (pendingSheetNames.length !== 2) return;
    const [n1, n2] = pendingSheetNames;
    if (!confirm(`¿Usar "${n1}" y "${n2}" como nombres de los viajeros?\n\nSe guardan en Config y los ven todos los dispositivos.`)) return;

    traveler1 = n1;
    traveler2 = n2;
    try {
        localStorage.setItem('japon2_traveler1', n1);
        localStorage.setItem('japon2_traveler2', n2);
    } catch (e) {}
    try {
        await saveConfigValue('Viajero1', n1);
        await saveConfigValue('Viajero2', n2);
    } catch (e) {
        alert('No se pudieron guardar los nombres en el Sheet: ' + e.message);
    }
    updateTravelerLabels();
    renderExpenses();
}

// ---------- Conversión de monedas (todo pasa por el dólar) ----------
function toUSD(amount, cur) {
    if (cur === 'JPY') return amount / JPY_USD_RATE;
    if (cur === 'ARS') return amount / ARS_USD_RATE;
    return amount;
}

function fromUSD(usd, cur) {
    if (cur === 'JPY') return usd * JPY_USD_RATE;
    if (cur === 'ARS') return usd * ARS_USD_RATE;
    return usd;
}

function convertAmount(amount, from, to) {
    return fromUSD(toUSD(amount, from), to);
}

function formatMoney(amount, cur) {
    const n = Number(amount) || 0;
    if (cur === 'JPY') return '¥' + Math.round(n).toLocaleString('es-AR');
    if (cur === 'USD') return 'US$ ' + n.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return '$' + Math.round(n).toLocaleString('es-AR') + ' ARS';
}

// Monto de un gasto en la moneda pedida: usa el valor guardado en el Sheet;
// si falta (gastos viejos), lo convierte desde otra moneda con la cotización actual.
function expenseAmountIn(exp, cur) {
    const stored = parseFloat(exp[SHEET_COL[cur]]);
    if (stored > 0) return stored;
    for (const other of CURRENCIES) {
        const v = parseFloat(exp[SHEET_COL[other]]);
        if (v > 0) return convertAmount(v, other, cur);
    }
    return 0;
}

// Moneda en la que se cargó el gasto (columna Moneda; si no está, la adivina)
function expenseOriginalCurrency(exp) {
    if (CURRENCIES.includes(exp.Moneda)) return exp.Moneda;
    for (const c of CURRENCIES) {
        if (parseFloat(exp[SHEET_COL[c]]) > 0) return c;
    }
    return 'JPY';
}

// ---------- Viajeros ----------

// [CAMBIO 19] Si no hay nombres (ni en Config ni en el navegador), los pide y los guarda en Config
async function ensureTravelerNames() {
    if (!traveler1 || !traveler2) {
        // [CAMBIO 30] Nombres genéricos y consejo para que coincidan en todos los dispositivos
        let p1 = prompt("Nombre del Viajero 1\n(se guarda para todos los dispositivos: definilo una vez y no lo cambies):", traveler1 || "Usuario 1");
        let p2 = prompt("Nombre del Viajero 2\n(se guarda para todos los dispositivos: definilo una vez y no lo cambies):", traveler2 || "Usuario 2");
        traveler1 = p1 || "Usuario 1";
        traveler2 = p2 || "Usuario 2";
        localStorage.setItem('japon2_traveler1', traveler1);
        localStorage.setItem('japon2_traveler2', traveler2);
        try {
            await saveConfigValue('Viajero1', traveler1);
            await saveConfigValue('Viajero2', traveler2);
        } catch (e) {
            console.warn('No se pudieron guardar los nombres en Config:', e);
        }
    }
    updateTravelerLabels();
}

function updateTravelerLabels() {
    const selectPayer = document.getElementById('exp-payer');
    const lblP1 = document.getElementById('lbl-p1');
    const lblP2 = document.getElementById('lbl-p2');

    const p1Name = p1Default();
    const p2Name = p2Default();

    if (selectPayer) {
        selectPayer.innerHTML = `
            <option value="p1">${p1Name}</option>
            <option value="p2">${p2Name}</option>
        `;
    }
    if (lblP1) lblP1.innerText = `Total Pagado por ${p1Name}:`;
    if (lblP2) lblP2.innerText = `Total Pagado por ${p2Name}:`;

    // [CAMBIO 11] Opciones de división con los nombres de los viajeros
    const splitSel = document.getElementById('exp-split');
    if (splitSel) {
        splitSel.options[1].text = `Solo de ${p1Name} (no se divide)`;
        splitSel.options[2].text = `Solo de ${p2Name} (no se divide)`;
    }

    // [CAMBIO 12] El desplegable del balance muestra la moneda elegida
    const balSel = document.getElementById('balance-currency');
    if (balSel) balSel.value = balanceCurrency;
}

// [CAMBIO 19] Cambia los nombres y los guarda en Config (los ven todos los dispositivos)
async function resetTravelers() {
       // [CAMBIO 30] Cartel: los nombres tienen que coincidir con los de los gastos ya cargados
    if (!confirm("Ojo: los gastos ya cargados guardan el nombre de quien pagó.\nSi cambiás un nombre, esos gastos se marcan con ⚠️ y no se cuentan en el balance.\n\nConsejo: usá siempre los mismos nombres (las mayúsculas no importan).\n\n¿Querés cambiar los nombres igual?")) return;
    const p1 = prompt("Nombre del Viajero 1:", p1Default());
    const p2 = prompt("Nombre del Viajero 2:", p2Default());
    try {
        if (p1) { traveler1 = p1; localStorage.setItem('japon2_traveler1', p1); await saveConfigValue('Viajero1', p1); }
        if (p2) { traveler2 = p2; localStorage.setItem('japon2_traveler2', p2); await saveConfigValue('Viajero2', p2); }
    } catch (e) {
        alert('No se pudieron guardar los nombres en el Sheet: ' + e.message);
    }
    updateTravelerLabels();
    renderExpenses();
}

// ---------- Cotizaciones en vivo ----------
async function fetchLiveExchangeRate() {
    try {
        const res = await fetch('https://dolarapi.com/v1/dolares/blue');
        const data = await res.json();
        if (data && data.venta) ARS_USD_RATE = parseFloat(data.venta);
    } catch (e) {
        console.warn("Usando tasa base ARS/USD.");
    }
    try {
        const res = await fetch('https://open.er-api.com/v6/latest/USD');
        const data = await res.json();
        if (data && data.rates && data.rates.JPY) JPY_USD_RATE = parseFloat(data.rates.JPY);
    } catch (e) {
        console.warn("Usando tasa base JPY/USD.");
    }
    updateRateIndicator();
}

function updateRateIndicator() {
    const ind = document.getElementById('rate-indicator');
    if (ind) {
        ind.innerText = `1 USD = ¥${JPY_USD_RATE.toFixed(2)} | 1 USD = $${Math.round(ARS_USD_RATE).toLocaleString('es-AR')} ARS (blue)`;
    }
}

// Conversor rápido: al escribir en una moneda, completa las otras dos
function convertCurrency(source) {
    const inputs = {
        JPY: document.getElementById('calc-jpy'),
        USD: document.getElementById('calc-usd'),
        ARS: document.getElementById('calc-ars')
    };
    if (!inputs.JPY || !inputs.USD || !inputs.ARS) return;

    const from = String(source).toUpperCase();
    const val = parseFloat(inputs[from].value);

    CURRENCIES.forEach(cur => {
        if (cur === from) return;
        if (isNaN(val)) { inputs[cur].value = ''; return; }
        const conv = convertAmount(val, from, cur);
        inputs[cur].value = cur === 'USD' ? conv.toFixed(2) : Math.round(conv);
    });
}

// [CAMBIO 12] Cambio de moneda del balance (no vuelve a pedir datos al Sheet)
function changeBalanceCurrency() {
    const sel = document.getElementById('balance-currency');
    if (!sel) return;
    balanceCurrency = sel.value;
    try { localStorage.setItem('japon2_balance_currency', balanceCurrency); } catch (e) {}
    renderExpenses();
}

// ---------- Leer y mostrar gastos ----------
async function loadExpensesFromSheet() {
    updateTravelerLabels();
    try {
        const res = await fetch(`${SCRIPT_URL}?sheet=Gastos`);
        const expenses = await res.json();
        rawExpenses = Array.isArray(expenses) ? expenses : [];
        renderExpenses();
        renderTravelerCard(); // [CAMBIO 42] si la tarjeta está abierta, se actualiza
    } catch (e) {
        console.error("Error al cargar gastos:", e);
    }
}

function renderExpenses() {
    const cur = balanceCurrency;
    const p1Name = p1Default();
    const p2Name = p2Default();

    let paidP1 = 0;   // lo que pagó Viajero 1
    let paidP2 = 0;   // lo que pagó Viajero 2
    let shareP1 = 0;  // [CAMBIO 11] lo que le correspondía pagar a Viajero 1

    // [CAMBIO 28] Gastos cuyo pagador no se reconoce, y todos los nombres que aparecen en el Sheet
    let unknownCount = 0;
    const unknownNames = [];
    const sheetNames = [];

    const tbody = document.getElementById('expense-table-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    if (rawExpenses.length > 0) {
        rawExpenses.forEach(exp => {
            const amount = expenseAmountIn(exp, cur);
            const payer = exp.PagadoPor || '';
            const who = whoPaid(payer, p1Name, p2Name); // [CAMBIO 28]

            // [CAMBIO 28] Anotar los nombres distintos que aparecen (sin repetir)
            const pTrim = String(payer).trim();
            if (pTrim && pTrim !== 'p1' && pTrim !== 'p2' && !sheetNames.some(n => normName(n) === normName(pTrim))) {
                sheetNames.push(pTrim);
            }

            const split = exp.DivididoPor || 'both';
            const splitLabel = split === 'p1_only' ? `solo ${p1Name}` : (split === 'p2_only' ? `solo ${p2Name}` : 'compartido');

            if (who === null) {
                // [CAMBIO 28] Pagador desconocido: no se cuenta en los totales ni en la división
                unknownCount++;
                if (pTrim && !unknownNames.includes(pTrim)) unknownNames.push(pTrim || '(vacío)');
                if (!pTrim && !unknownNames.includes('(vacío)')) unknownNames.push('(vacío)');
            } else {
                if (who === 'p1') paidP1 += amount;
                else paidP2 += amount;

                if (split === 'p1_only') {
                    shareP1 += amount;          // todo es de Viajero 1
                } else if (split === 'p2_only') {
                    shareP1 += 0;               // todo es de Viajero 2
                } else {
                    shareP1 += amount / 2;      // compartido 50/50
                }
            }

            // La moneda en que se cargó el gasto se muestra en negrita
            const orig = expenseOriginalCurrency(exp);
            const cell = c => {
                const txt = formatMoney(expenseAmountIn(exp, c), c);
                return c === orig ? `<b>${txt}</b>` : txt;
            };

            const safeID = String(exp.ID || '').replace(/'/g, "\\'"); // [CAMBIO 16]
            // [CAMBIO 28] Pagador desconocido: marcado con ⚠️
            const payerHTML = who === null
                ? `<span style="color:#b45309; font-weight:bold;" title="Este nombre no coincide con ningún viajero: no se cuenta en el balance">⚠️ ${payer || '(vacío)'}</span>`
                : payer;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${exp.Fecha || ''}</td>
                <td><b>${exp.Concepto || ''}</b></td>
                <td>${cell('JPY')}</td>
                <td>${cell('USD')}</td>
                <td>${cell('ARS')}</td>
                <td>${payerHTML}<br><span style="font-size:0.72rem; color:var(--text-muted);">${splitLabel}</span></td>
                <td>${exp.Categoria || ''}</td>
                <td>
                    <button onclick="editExpenseRow('${safeID}')" style="background:#0284c7; color:white; border:none; padding:2px 6px; border-radius:3px; cursor:pointer; font-weight:bold;">✏️</button>
                    <button onclick="deleteExpenseRow('${safeID}')" style="background:#ef4444; color:white; border:none; padding:2px 6px; border-radius:3px; cursor:pointer; font-weight:bold;">🗑</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } else {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; color:var(--text-muted);">No hay gastos registrados.</td></tr>`;
    }

    document.getElementById('total-p1-usd').innerText = formatMoney(paidP1, cur);
    document.getElementById('total-p2-usd').innerText = formatMoney(paidP2, cur);
    document.getElementById('total-trip-usd').innerText = formatMoney(paidP1 + paidP2, cur);

    const settlementText = document.getElementById('settlement-text');

    // [CAMBIO 28] Si hay pagadores sin reconocer, se avisa en vez de mostrar una deuda que podría ser falsa
    if (unknownCount > 0) {
        pendingSheetNames = sheetNames.length === 2 ? sheetNames.slice() : [];
                // [CAMBIO 28b] Mantener el orden Viajero 1 / Viajero 2: si los nombres quedaron al revés
        // respecto de los viajeros actuales, se dan vuelta (para no invertir los "solo de X").
        if (pendingSheetNames.length === 2 &&
            (normName(pendingSheetNames[0]) === normName(p2Name) || normName(pendingSheetNames[1]) === normName(p1Name))) {
            pendingSheetNames.reverse();
        }
        const btn = pendingSheetNames.length === 2
            ? `<br><button onclick="adoptSheetNames()" style="margin-top:6px; background:#7c3aed; color:white; border:none; padding:4px 8px; border-radius:4px; cursor:pointer; font-weight:bold; font-size:0.8rem;">Usar "${pendingSheetNames[0]}" y "${pendingSheetNames[1]}" como viajeros</button>`
            : '';
        settlementText.innerHTML = `<span style="color:#b45309;">⚠️ ${unknownCount} gasto(s) con un pagador que no coincide con los viajeros (${unknownNames.join(', ')}). No se cuentan en el balance hasta corregirlos.</span>${btn}`;
        return;
    }
    pendingSheetNames = [];

    // Saldo = lo que pagó Viajero 1 menos lo que le correspondía pagar.
    // Positivo: Viajero 2 le debe a Viajero 1. Negativo: al revés.
    const balance = paidP1 - shareP1;
    const minDiff = { JPY: 50, USD: 0.5, ARS: 500 }[cur];  // diferencias chicas = saldado
    if (Math.abs(balance) < minDiff) {
        settlementText.innerText = "Cuentas saldadas";
    } else if (balance > 0) {
        settlementText.innerText = `${p2Name} le debe ${formatMoney(balance, cur)} a ${p1Name}`;
    } else {
        settlementText.innerText = `${p1Name} le debe ${formatMoney(Math.abs(balance), cur)} a ${p2Name}`;
    }
}

// ---------- Editar, borrar y guardar ----------

// [CAMBIO 16] Busca el gasto por su ID
function findExpenseByID(id) {
    return rawExpenses.find(e => String(e.ID || '') === String(id)) || null;
}

function editExpenseRow(id) {
    const exp = findExpenseByID(id);
    if (!exp) return;

    editingExpenseID = exp.ID || ''; // [CAMBIO 16]
    // Se siguen completando por compatibilidad (si el gasto no tuviera ID)
    document.getElementById('exp-old-concept').value = exp.Concepto;
    document.getElementById('exp-old-date').value = exp.Fecha;

    const orig = expenseOriginalCurrency(exp);
    const origAmount = expenseAmountIn(exp, orig);

    document.getElementById('exp-date').value = formatDateToISO(parseDateStr(exp.Fecha));
    document.getElementById('exp-concept').value = exp.Concepto;
    document.getElementById('exp-currency').value = orig;
    document.getElementById('exp-amount').value = orig === 'USD' ? origAmount.toFixed(2) : Math.round(origAmount);
    // [CAMBIO 28] Comparación flexible del nombre (si no se reconoce, queda Viajero 1 para que lo corrijas)
    document.getElementById('exp-payer').value = whoPaid(exp.PagadoPor, p1Default(), p2Default()) || 'p1';
    document.getElementById('exp-category').value = exp.Categoria || 'Entradas';
    document.getElementById('exp-split').value = exp.DivididoPor || 'both';

    document.getElementById('expense-form-title').innerText = "✏️ Editar Gasto";
}

async function deleteExpenseRow(id) {
    const exp = findExpenseByID(id);
    if (!exp) return;
    if (!confirm(`¿Estás seguro de eliminar el gasto "${exp.Concepto}"?`)) return;

    try {
        await fetch(SCRIPT_URL, {
            method: 'POST',
            body: JSON.stringify({
                action: 'delete',
                sheet: 'Gastos',
                ID: exp.ID || '',        // [CAMBIO 16] borra exactamente esta fila
                title: exp.Concepto,     // respaldo si no tuviera ID
                date: exp.Fecha
            })
        });
        loadExpensesFromSheet();
    } catch (err) {
        alert("Error al eliminar el gasto.");
    }
}

function saveExpenseForm(e) {
    e.preventDefault();
    const currency = document.getElementById('exp-currency').value;
    const rawAmount = parseFloat(document.getElementById('exp-amount').value) || 0;

    // [CAMBIO 12] Calcula el monto en las tres monedas con la cotización de hoy
    const amounts = {};
    CURRENCIES.forEach(c => {
        amounts[c] = (c === currency) ? rawAmount : convertAmount(rawAmount, currency, c);
    });

    const p1Name = p1Default();
    const p2Name = p2Default();

    const oldConcept = document.getElementById('exp-old-concept').value;
    const oldDate = document.getElementById('exp-old-date').value;

    const expenseData = {
        sheet: 'Gastos',
        ID: editingExpenseID,    // [CAMBIO 16] '' = gasto nuevo; con ID = edita esa fila exacta
        Fecha: formatDateStandard(document.getElementById('exp-date').value),
        Concepto: document.getElementById('exp-concept').value,
        Monto_ARS: Math.round(amounts.ARS),
        Monto_Dlr: amounts.USD.toFixed(2),
        Monto_JPY: Math.round(amounts.JPY),
        Moneda: currency,
        PagadoPor: document.getElementById('exp-payer').value === 'p1' ? p1Name : p2Name,
        Categoria: document.getElementById('exp-category').value,
        DivididoPor: document.getElementById('exp-split').value,
        oldTitle: oldConcept,
        oldDate: oldDate
    };

    fetch(SCRIPT_URL, {
        method: "POST",
        body: JSON.stringify(expenseData)
    }).then(() => {
        loadExpensesFromSheet();
        document.getElementById('expense-form').reset();
        document.getElementById('exp-old-concept').value = "";
        document.getElementById('exp-old-date').value = "";
        editingExpenseID = ''; // [CAMBIO 16]
        document.getElementById('expense-form-title').innerText = "➕ Registrar Gasto";
    });
}
