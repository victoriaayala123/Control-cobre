let db = JSON.parse(localStorage.getItem('deposito_cobre')) || [];

function actualizar() {
    const lista = document.getElementById('listaMovimientos');
    if (!lista) return;
    
    lista.innerHTML = '';
    let suma = 0;

    [...db].reverse().forEach(item => {
        suma += parseFloat(item.peso);
        lista.innerHTML += `
            <div class="record-item">
                <div class="record-info">
                    <strong>${item.cat}</strong>
                    <span>${item.fecha}</span>
                </div>
                <div class="record-weight">${item.peso} kg</div>
            </div>
        `;
    });

    document.getElementById('totalKg').innerText = suma.toFixed(2) + ' kg';
    document.getElementById('totalCount').innerText = db.length;
    localStorage.setItem('deposito_cobre', JSON.stringify(db));
}

function agregar() {
    const pesoInput = document.getElementById('peso');
    const peso = pesoInput.value;
    const cat = document.getElementById('categoria').value;
    const ahora = new Date();
    const fecha = ahora.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + " - " + ahora.toLocaleDateString();

    if (!peso || peso <= 0) {
        alert("Por favor, ingrese un peso válido.");
        return;
    }

    db.push({ cat, peso: parseFloat(peso).toFixed(2), fecha });
    pesoInput.value = '';
    actualizar();
}

function generarPDF() {
    if (db.length === 0) return alert("No hay datos para exportar.");
    
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Encabezado
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, 210, 35, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text("REPORTE DE INGRESO DE COBRE", 14, 22);
    
    doc.setTextColor(100);
    doc.setFontSize(10);
    doc.text(`Software: CopperStock Pro | Generado: ${new Date().toLocaleString()}`, 14, 42);

    const filas = db.map(i => [i.fecha, i.cat, i.peso + " kg"]);
    const total = db.reduce((s, i) => s + parseFloat(i.peso), 0).toFixed(2);
    
    doc.autoTable({
        head: [['Fecha y Hora', 'Categoría', 'Peso Neto']],
        body: filas,
        startY: 48,
        theme: 'striped',
        headStyles: { fillColor: [184, 115, 51] }
    });

    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`PESO TOTAL ACUMULADO: ${total} kg`, 130, doc.lastAutoTable.finalY + 15);
    
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text("© 2024 Desarrollado por Tu Marca - Software de Uso Profesional", 14, 285);

    doc.save(`Reporte_Cobre_${new Date().toLocaleDateString().replace(/\//g, '-')}.pdf`);
}

function limpiar() {
    if (confirm("¿Está seguro de que desea eliminar todos los registros?")) {
        db = [];
        actualizar();
    }
}

// Inicializar la vista al cargar
actualizar();