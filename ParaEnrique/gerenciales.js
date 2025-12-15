/*
 * ============================================
 * REPORTES GERENCIALES - FUNCIONAL
 * Sistema Na'Guara
 * ============================================
 * 
 * INSTRUCCIONES:
 * 1. Este archivo maneja SOLO los reportes Gerenciales
 * 2. Incluir en Reportes.html DESPUÉS de reportes.js
 * 3. Endpoints necesarios en backend:
 *    - /api/reportes/rentabilidad-producto
 *    - /api/reportes/comparativo-ventas
 *    - /api/reportes/kpis-negocio
 */

class ReportesGerenciales {
    constructor() {
        this.chart = null;
        this.init();
    }

    init() {
        console.log('Inicializando Reportes Gerenciales...');
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Tabs de reportes
        document.querySelectorAll('#ger-report-tabs [data-report]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Activar tab
                document.querySelectorAll('#ger-report-tabs .tab-button').forEach(b => {
                    b.classList.remove('active');
                });
                e.currentTarget.classList.add('active');

                // Obtener tipo de reporte
                const tipo = e.currentTarget.getAttribute('data-report');
                const tipoNormalizado = this.normalizarNombre(tipo);

                // Mostrar/ocultar filtros según reporte
                this.toggleFiltros(tipoNormalizado);

                // Cargar reporte
                this.cargarReporte(tipoNormalizado);
            });
        });

        // Cambios en filtros
        ['ger-periodo', 'ger-tipo-comparacion', 'ger-limite'].forEach(id => {
            document.getElementById(id)?.addEventListener('change', () => {
                const activeTab = document.querySelector('#ger-report-tabs .tab-button.active');
                if (activeTab) {
                    const tipo = this.normalizarNombre(activeTab.getAttribute('data-report'));
                    this.cargarReporte(tipo);
                }
            });
        });

        // Botones de vista
        document.getElementById('ger-view-chart')?.addEventListener('click', () => {
            document.getElementById('ger-chart-section').classList.remove('hidden');
            document.getElementById('ger-table-section').classList.add('hidden');
            document.getElementById('ger-view-chart').classList.add('active');
            document.getElementById('ger-view-table').classList.remove('active');
        });

        document.getElementById('ger-view-table')?.addEventListener('click', () => {
            document.getElementById('ger-table-section').classList.remove('hidden');
            document.getElementById('ger-chart-section').classList.add('hidden');
            document.getElementById('ger-view-table').classList.add('active');
            document.getElementById('ger-view-chart').classList.remove('active');
        });

        // Exportar PDF
        document.getElementById('ger-export-pdf')?.addEventListener('click', () => {
            this.exportarPDF();
        });
    }

    normalizarNombre(nombre) {
        return nombre
            .replace('rentabilidadProducto', 'rentabilidad-producto')
            .replace('comparativoVentas', 'comparativo-ventas')
            .replace('kpisNegocio', 'kpis-negocio');
    }

    toggleFiltros(tipo) {
        const periodoSection = document.getElementById('ger-periodo-section');
        const tipoSection = document.getElementById('ger-tipo-section');
        const limiteSection = document.getElementById('ger-limite-section');

        // Ocultar todos
        if (periodoSection) periodoSection.style.display = 'none';
        if (tipoSection) tipoSection.style.display = 'none';
        if (limiteSection) limiteSection.style.display = 'none';

        // Mostrar según reporte
        if (tipo === 'rentabilidad-producto' && limiteSection) {
            limiteSection.style.display = 'block';
        } else if (tipo === 'comparativo-ventas' && tipoSection) {
            tipoSection.style.display = 'block';
        } else if (tipo === 'kpis-negocio' && periodoSection) {
            periodoSection.style.display = 'block';
        }
    }

    async cargarReporte(tipo) {
        console.log('Cargando reporte gerencial:', tipo);

        try {
            // Construir URL
            let url = `/api/reportes/${tipo}`;
            const params = new URLSearchParams();

            // Agregar filtros según tipo
            if (tipo === 'rentabilidad-producto') {
                const limite = document.getElementById('ger-limite')?.value || '20';
                params.append('limite', limite);
            } else if (tipo === 'comparativo-ventas') {
                const tipoComp = document.getElementById('ger-tipo-comparacion')?.value || 'mensual';
                params.append('tipo', tipoComp);
            } else if (tipo === 'kpis-negocio') {
                const periodo = document.getElementById('ger-periodo')?.value || 'mes';
                params.append('periodo', periodo);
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
            document.getElementById('ger-stat-1').textContent = this.formatearNumero(data.stats.total);
            document.getElementById('ger-stat-2').textContent = this.formatearNumero(data.stats.count);
            document.getElementById('ger-stat-3').textContent = this.formatearNumero(data.stats.average);
        }

        // Renderizar gráfico
        if (data.chartData) {
            this.renderizarGrafico(data.chartData);
        }

        // Renderizar tabla
        const tableData = data.tableData || data.topProductos;
        if (tableData) {
            this.renderizarTabla(tableData);
        }
    }

    renderizarGrafico(chartData) {
        const canvas = document.getElementById('ger-main-chart');
        if (!canvas) return;

        // Destruir gráfico anterior
        if (this.chart) {
            this.chart.destroy();
        }

        const labels = chartData.labels || [];
        const datasets = [{
            label: 'Datos',
            data: chartData.data || [],
            backgroundColor: 'rgba(34, 197, 94, 0.7)',
            borderColor: '#22c55e',
            borderWidth: 2
        }];

        // Crear gráfico
        this.chart = new Chart(canvas, {
            type: 'bar',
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
        const tbody = document.getElementById('ger-table-body');
        const thead = document.getElementById('ger-table-headers');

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
        const tbody = document.getElementById('ger-table-body');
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
            doc.text('Sistema Na\'Guara - Reporte Gerencial', 105, 20, { align: 'center' });

            // Fecha
            doc.setFontSize(10);
            doc.text(`Generado: ${new Date().toLocaleString('es-VE')}`, 20, 30);

            // Tabla
            const tbody = document.getElementById('ger-table-body');
            const thead = document.getElementById('ger-table-headers');

            if (tbody && thead) {
                const headers = Array.from(thead.querySelectorAll('th')).map(th => th.textContent);
                const rows = Array.from(tbody.querySelectorAll('tr')).map(tr =>
                    Array.from(tr.querySelectorAll('td')).map(td => td.textContent)
                );

                doc.autoTable({
                    head: [headers],
                    body: rows,
                    startY: 40,
                    headStyles: { fillColor: [34, 197, 94] }
                });
            }

            doc.save(`gerencial_${Date.now()}.pdf`);
            console.log('PDF exportado');

        } catch (error) {
            console.error('Error exportando PDF:', error);
            alert('Error al generar PDF');
        }
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    window.reportesGerenciales = new ReportesGerenciales();
    console.log('Reportes Gerenciales listos');
});
