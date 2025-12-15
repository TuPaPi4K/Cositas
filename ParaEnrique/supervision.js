/*
 * ============================================
 * REPORTES DE SUPERVISIÓN - FUNCIONAL
 * Sistema Na'Guara
 * ============================================
 * 
 * INSTRUCCIONES:
 * 1. Este archivo maneja SOLO los reportes de Supervisión
 * 2. Incluir en Reportes.html DESPUÉS de reportes.js
 * 3. Endpoints necesarios en backend:
 *    - /api/reportes/producto-mas-vendido
 *    - /api/reportes/stock-minimo  
 *    - /api/reportes/cierre-caja
 */

class ReportesSupervision {
    constructor() {
        this.chart = null;
        this.init();
    }

    init() {
        console.log('Inicializando Reportes de Supervisión...');
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Tabs de reportes
        document.querySelectorAll('#sup-report-tabs [data-report]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Activar tab
                document.querySelectorAll('#sup-report-tabs .tab-button').forEach(b => {
                    b.classList.remove('active');
                });
                e.currentTarget.classList.add('active');

                // Obtener tipo de reporte
                const tipo = e.currentTarget.getAttribute('data-report');
                const tipoNormalizado = this.normalizarNombre(tipo);

                // Mostrar/ocultar selector de período para Cierre de Caja
                const periodSelector = document.getElementById('cierre-period-selector');
                if (tipoNormalizado === 'cierre-caja') {
                    periodSelector.classList.remove('hidden');
                } else {
                    periodSelector.classList.add('hidden');
                }

                // Cargar reporte
                this.cargarReporte(tipoNormalizado);
            });
        });

        // Selectores de período
        document.querySelectorAll('#cierre-period-selector [data-period]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Activar botón
                document.querySelectorAll('#cierre-period-selector .tab-button').forEach(b => {
                    b.classList.remove('active');
                });
                e.currentTarget.classList.add('active');

                // Recargar si hay un reporte activo
                const activeTab = document.querySelector('#sup-report-tabs .tab-button.active');
                if (activeTab) {
                    const tipo = this.normalizarNombre(activeTab.getAttribute('data-report'));
                    this.cargarReporte(tipo);
                }
            });
        });

        // Botones de vista
        document.getElementById('sup-view-chart')?.addEventListener('click', () => {
            document.getElementById('sup-chart-section').classList.remove('hidden');
            document.getElementById('sup-table-section').classList.add('hidden');
            document.getElementById('sup-view-chart').classList.add('active');
            document.getElementById('sup-view-table').classList.remove('active');
        });

        document.getElementById('sup-view-table')?.addEventListener('click', () => {
            document.getElementById('sup-table-section').classList.remove('hidden');
            document.getElementById('sup-chart-section').classList.add('hidden');
            document.getElementById('sup-view-table').classList.add('active');
            document.getElementById('sup-view-chart').classList.remove('active');
        });

        // Exportar PDF
        document.getElementById('sup-export-pdf')?.addEventListener('click', () => {
            this.exportarPDF();
        });
    }

    normalizarNombre(nombre) {
        return nombre
            .replace('productoMasVendido', 'producto-mas-vendido')
            .replace('stockMinimo', 'stock-minimo')
            .replace('cierreCaja', 'cierre-caja');
    }

    async cargarReporte(tipo) {
        console.log('Cargando reporte:', tipo);

        try {
            // Construir URL
            let url = `/api/reportes/${tipo}`;
            const params = new URLSearchParams();

            // Agregar período si aplica
            if (tipo === 'cierre-caja') {
                const periodBtn = document.querySelector('#cierre-period-selector .tab-button.active');
                if (periodBtn) {
                    params.append('periodo', periodBtn.getAttribute('data-period') || 'diario');
                }
            } else {
                params.append('periodo', 'mes'); // Por defecto para otros reportes
            }

            if (params.toString()) {
                url += `?${params.toString()}`;
            }

            console.log('URL:', url);

            // Hacer petición
            const response = await fetch(url, { credentials: 'include' });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data = await response.json();
            console.log('Datos recibidos:', data);

            // Renderizar
            this.renderizarReporte(data, tipo);

        } catch (error) {
            console.error('Error:', error);
            this.mostrarError(error.message);
        }
    }

    renderizarReporte(data, tipo) {
        // Actualizar estadísticas
        if (data.stats) {
            document.getElementById('sup-stat-1').textContent = this.formatearNumero(data.stats.total);
            document.getElementById('sup-stat-2').textContent = this.formatearNumero(data.stats.count);
            document.getElementById('sup-stat-3').textContent = this.formatearNumero(data.stats.average);
        }

        // Renderizar gráfico
        if (data.chartData) {
            this.renderizarGrafico(data.chartData, tipo);
        }

        // Renderizar tabla
        if (data.tableData) {
            this.renderizarTabla(data.tableData);
        }
    }

    renderizarGrafico(chartData, tipo) {
        const canvas = document.getElementById('sup-main-chart');
        if (!canvas) return;

        // Destruir gráfico anterior
        if (this.chart) {
            this.chart.destroy();
        }

        const labels = chartData.labels || [];
        let datasets = [];
        let chartType = 'bar';

        // Cierre de Caja usa gráfico de líneas con ingresos/egresos
        if (tipo === 'cierre-caja' && Array.isArray(chartData.data) && chartData.data[0]?.ingresos) {
            chartType = 'line';
            datasets = [
                {
                    label: 'Ingresos',
                    data: chartData.data.map(d => d.ingresos),
                    borderColor: '#22c55e',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    tension: 0.4
                },
                {
                    label: 'Egresos',
                    data: chartData.data.map(d => d.egresos),
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    tension: 0.4
                }
            ];
        } else {
            // Gráfico genérico
            datasets = [{
                label: 'Datos',
                data: chartData.data || [],
                backgroundColor: 'rgba(124, 58, 237, 0.7)',
                borderColor: '#7c3aed',
                borderWidth: 2
            }];
        }

        // Crear gráfico
        this.chart = new Chart(canvas, {
            type: chartType,
            data: { labels, datasets },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: true }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });
    }

    renderizarTabla(tableData) {
        const tbody = document.getElementById('sup-table-body');
        const thead = document.getElementById('sup-table-headers');

        if (!tbody) return;

        tbody.innerHTML = '';
        if (thead) thead.innerHTML = '';

        if (!tableData || tableData.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" class="text-center py-8">Sin datos</td></tr>';
            return;
        }

        // Detectar columnas
        const columnas = Object.keys(tableData[0]).map(key => ({
            key: key,
            label: key.replace(/_/g, ' ').toUpperCase()
        }));

        // Headers
        if (thead) {
            columnas.forEach(col => {
                const th = document.createElement('th');
                th.className = 'px-6 py-3 text-left font-semibold';
                th.textContent = col.label;
                thead.appendChild(th);
            });
        }

        // Filas
        tableData.forEach(row => {
            const tr = document.createElement('tr');
            tr.className = 'border-b hover:bg-gray-50';

            columnas.forEach(col => {
                const td = document.createElement('td');
                td.className = 'px-6 py-3 text-sm';
                const valor = row[col.key];
                td.textContent = typeof valor === 'number' ? this.formatearNumero(valor) : (valor || '-');
                tr.appendChild(td);
            });

            tbody.appendChild(tr);
        });
    }

    formatearNumero(valor) {
        if (!valor && valor !== 0) return '-';
        return Number(valor).toLocaleString('es-VE', { maximumFractionDigits: 2 });
    }

    mostrarError(mensaje) {
        const tbody = document.getElementById('sup-table-body');
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="10" class="text-center text-red-500 py-4">Error: ${mensaje}</td></tr>`;
        }
    }

    exportarPDF() {
        console.log('Exportando PDF...');

        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // Header
            doc.setFontSize(16);
            doc.text('Sistema Na\'Guara - Reporte de Supervisión', 105, 20, { align: 'center' });

            // Fecha
            doc.setFontSize(10);
            doc.text(`Generado: ${new Date().toLocaleString('es-VE')}`, 20, 30);

            // Tabla
            const tbody = document.getElementById('sup-table-body');
            const thead = document.getElementById('sup-table-headers');

            if (tbody && thead) {
                const headers = Array.from(thead.querySelectorAll('th')).map(th => th.textContent);
                const rows = Array.from(tbody.querySelectorAll('tr')).map(tr =>
                    Array.from(tr.querySelectorAll('td')).map(td => td.textContent)
                );

                doc.autoTable({
                    head: [headers],
                    body: rows,
                    startY: 40,
                    headStyles: { fillColor: [124, 58, 237] }
                });
            }

            doc.save(`supervision_${Date.now()}.pdf`);
            console.log('PDF exportado');

        } catch (error) {
            console.error('Error exportando PDF:', error);
            alert('Error al generar PDF');
        }
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.reportesSupervision = new ReportesSupervision();
    console.log('Reportes de Supervisión listos');
});
