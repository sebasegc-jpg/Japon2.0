// ===== notas.js =====
// [CAMBIO 33] Pestaña Notas: título, texto y hasta 2 links de referencia (sin fecha).
// Pestaña "Notas" del Sheet: Titulo | Texto | Referencia1 | Referencia2 | ID (prefijo NO-).
// Agregar, editar y borrar funcionan igual que en Recomendaciones (por ID).

let notasData = [];
let editingNotaID = ''; // ID de la nota que se está editando ('' = nueva)

// Abre la pestaña y lee las notas del Sheet (así se ven los cambios hechos desde otro dispositivo)
function openNotasTab(evt) {
    switchTab('notas', evt);
    loadNotasFromSheet();
}

async function loadNotasFromSheet() {
    const container = document.getElementById('notas-container');
    try {
        const res = await fetch(`${SCRIPT_URL}?sheet=Notas`);
        const data = await res.json();
        notasData = Array.isArray(data) ? data.filter(n => String(n.Titulo || '').trim() !== '') : [];
        if (notasData.length === 0) {
            container.innerHTML = `<p style="color:var(--text-muted);">Todavía no hay notas. Tocá "➕ Nueva Nota" para agregar la primera.</p>`;
            return;
        }
        container.innerHTML = notasData.map((nota, idx) => {
            const title = escapeAttr(String(nota.Titulo).trim());
            const body = formatMarkdown(nota.Texto || '') || '<span style="color:var(--text-muted);">Sin texto.</span>';
            return `
                <details class="compact-item">
                    <summary class="compact-summary">
                        <span class="summary-title">📝 ${title}</span>
                        <span class="summary-badge">Ver nota</span>
                    </summary>
                    <div class="compact-content">
                        ${body}
                        ${buildRefButtonsHTML(nota.Referencia1, nota.Referencia2)}
                        <div style="margin-top:0.8rem; display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;">
                            <button onclick="editNota(${idx})" style="background:#0284c7; color:white; border:none; padding:4px 8px; border-radius:4px; font-weight:bold; cursor:pointer;">
                                ✏️ Editar
                            </button>
                            <button onclick="deleteNota(${idx})" style="background:#ef4444; color:white; border:none; padding:4px 8px; border-radius:4px; font-weight:bold; cursor:pointer;">
                                🗑 Eliminar
                            </button>
                        </div>
                    </div>
                </details>
            `;
        }).join('');
    } catch (e) {
        container.innerHTML = `<p style="color:var(--text-muted);">Error al cargar las notas. ¿Existe la pestaña "Notas" en el Sheet?</p>`;
    }
}

function openAddNotaModal() {
    document.getElementById('notaForm').reset();
    editingNotaID = '';
    document.getElementById('notaModalTitle').innerText = '➕ Nueva Nota';
    document.getElementById('notaModal').style.display = 'flex';
}

function editNota(idx) {
    const nota = notasData[idx];
    if (!nota) return;
    document.getElementById('notaForm').reset();
    editingNotaID = String(nota.ID || '');
    document.getElementById('notaModalTitle').innerText = '✏️ Editar Nota';
    document.getElementById('nota-title').value = String(nota.Titulo || '').trim();
    document.getElementById('nota-text').value = nota.Texto || '';
    document.getElementById('nota-ref1').value = String(nota.Referencia1 || '').trim();
    document.getElementById('nota-ref2').value = String(nota.Referencia2 || '').trim();
    document.getElementById('notaModal').style.display = 'flex';
}

async function deleteNota(idx) {
    const nota = notasData[idx];
    if (!nota) return;
    const title = String(nota.Titulo || '').trim();
    if (!confirm(`¿Seguro que querés eliminar la nota "${title}"?`)) return;
    try {
        const res = await fetch(SCRIPT_URL, {
            method: 'POST',
            // Con ID borra exactamente esa fila; el título queda de respaldo
            body: JSON.stringify({ action: 'delete', sheet: 'Notas', ID: nota.ID || '', Titulo: title })
        });
        const msg = await res.text();
        if (msg.startsWith('Error')) throw new Error(msg);
        await loadNotasFromSheet();
    } catch (err) {
        alert('No se pudo eliminar la nota: ' + err.message);
    }
}

async function saveNotaForm(e) {
    e.preventDefault();
    const refs = readRefInputs('nota-ref1', 'nota-ref2'); // mismo control que el cambio 32
    if (!refs) return;

    const notaData = {
        sheet: 'Notas',
        ID: editingNotaID, // '' = nueva; con ID = edita esa fila exacta
        Titulo: document.getElementById('nota-title').value.trim(),
        Texto: document.getElementById('nota-text').value,
        Referencia1: refs.ref1, // siempre se mandan, así editar no los borra
        Referencia2: refs.ref2
    };

    const submitBtn = e.submitter || document.querySelector('#notaForm button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.innerText : '';
    if (submitBtn) { submitBtn.disabled = true; submitBtn.innerText = '⏳ Guardando...'; }

    try {
        const res = await fetch(SCRIPT_URL, { method: 'POST', body: JSON.stringify(notaData) });
        const msg = await res.text();
        if (msg.startsWith('Error')) throw new Error(msg);
        await loadNotasFromSheet();
        closeModal('notaModal');
        document.getElementById('notaForm').reset();
        editingNotaID = '';
    } catch (err) {
        alert('No se pudo guardar la nota: ' + err.message);
    } finally {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.innerText = originalBtnText; }
    }
}
