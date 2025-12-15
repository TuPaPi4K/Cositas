// =========================================
// SISTEMA DE REPORTES NA'GUARA
// Versión Completa y Funcional
// =========================================

class ReportesManager {
    constructor() {
        this.currentReport = null;
        this.currentPrefix = '';
        this.chart = null;
        this.init();
    }

    init() {
        console.log('🚀 Inicializando Sistema de Reportes Na\'Guara...');
        this.setupEventListeners();
        console.log('✅ Sistema inicializado correctamente');
    }

    setupEventListeners() {
        // ===== NAVEGACIÓN PRINCIPAL =====
        document.querySelectorAll('[data-category]').forEach(card => {
            card.addEventListener('click', (e) => {
                const category = e.currentTarget.getAttribute('data-category');
                this.showScreen(category);
            });
        });

        // ===== BOTONES VOLVER =====
        ['back-to-main', 'back-to-main-sup', 'back-to-main-ger'].forEach(id => {
            document.getElementById(id)?.addEventListener('click', () => {
                this.showScreen('main');
            });
        });

        // ===== REPORTES DE OPERACIÓN =====
        document.querySelectorAll('#report-tabs [data-report]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.activateTab(btn, '#report-tabs');
                const type = btn.getAttribute('data-report');
                this.loadReport(type, '');
            });
        });

        // ===== REPORTES DE SUPERVISIÓN =====
        document.querySelectorAll('#sup-report-tabs [data-report]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.activateTab(btn, '#sup-report-tabs');
                const type = this.normalizeReportName(btn.getAttribute('data-report'));

                // Mostrar/ocultar selector de período solo para Cierre de Caja
                const periodSelector = document.getElementById('cierre-period-selector');
                if (periodSelector) {
                    if (type === 'cierre-caja') {
                        periodSelector.classList.remove('hidden');
                    } else {
                        periodSelector.classList.add('hidden');
                    }
                }

                this.loadReport(type, 'sup-');
            });
        });

        // ===== REPORTES GERENCIALES =====
        document.querySelectorAll('#ger-report-tabs [data-report]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.activateTab(btn, '#ger-report-tabs');
                const type = this.normalizeReportName(btn.getAttribute('data-report'));
                this.toggleGerencialFilters(type);
                this.loadReport(type, 'ger-');
            });
        });

        // ===== SELECTORES DE PERÍODO =====
        this.setupPeriodSelector('#period-selector', '');
        this.setupPeriodSelector('#cierre-period-selector', 'sup-');

        // ===== FILTROS GERENCIALES =====
        ['ger-periodo', 'ger-tipo-comparacion', 'ger-limite'].forEach(id => {
            document.getElementById(id)?.addEventListener('change', () => {
                if (this.currentReport && this.currentPrefix === 'ger-') {
                    this.loadReport(this.currentReport, 'ger-');
                }
            });
        });

        // ===== VISTAS (GRÁFICO/TABLA) =====
        this.setupViewToggles('', 'chart-section', 'table-section', 'view-chart', 'view-table');
        this.setupViewToggles('sup-', 'chart-section', 'table-section', 'view-chart', 'view-table');
        this.setupViewToggles('ger-', 'chart-section', 'table-section', 'view-chart', 'view-table');

        // ===== EXPORTACIÓN =====
        document.getElementById('export-pdf')?.addEventListener('click', () => this.exportToPDF());
        document.getElementById('sup-export-pdf')?.addEventListener('click', () => this.exportToPDF());
        document.getElementById('ger-export-pdf')?.addEventListener('click', () => this.exportToPDF());
    }

    setupPeriodSelector(selector, prefix) {
        document.querySelectorAll(`${selector} [data-period]`).forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.activateTab(btn, selector);
                if (this.currentReport) {
                    this.loadReport(this.currentReport, prefix);
                }
            });
        });
    }

    setupViewToggles(prefix, chartId, tableId, chartBtn, tableBtn) {
        const chartButton = document.getElementById(prefix + chartBtn);
        const tableButton = document.getElementById(prefix + tableBtn);
        const chartSection = document.getElementById(prefix + chartId);
        const tableSection = document.getElementById(prefix + tableId);

        chartButton?.addEventListener('click', () => {
            chartSection?.classList.remove('hidden');
            tableSection?.classList.add('hidden');
            chartButton.classList.add('active');
            tableButton?.classList.remove('active');
        });

        tableButton?.addEventListener('click', () => {
            tableSection?.classList.remove('hidden');
            chartSection?.classList.add('hidden');
            tableButton.classList.add('active');
            chartButton?.classList.remove('active');
        });
    }

    toggleGerencialFilters(type) {
        const periodoSection = document.getElementById('ger-periodo-section');
        const tipoSection = document.getElementById('ger-tipo-section');
        const limiteSection = document.getElementById('ger-limite-section');

        // Reset todos ocultos
        if (periodoSection) periodoSection.style.display = 'none';
        if (tipoSection) tipoSection.style.display = 'none';
        if (limiteSection) limiteSection.style.display = 'none';

        // Mostrar filtros específicos según reporte
        if (type === 'rentabilidad-producto' && limiteSection) {
            limiteSection.style.display = 'block';
        } else if (type === 'comparativo-ventas' && tipoSection) {
            tipoSection.style.display = 'block';
        } else if (type === 'kpis-negocio' && periodoSection) {
            periodoSection.style.display = 'block';
        }
    }

    activateTab(btn, container) {
        document.querySelectorAll(`${container} .tab-button`).forEach(b => {
            b.classList.remove('active');
        });
        btn.classList.add('active');
    }

    normalizeReportName(name) {
        return name
            .replace('productoMasVendido', 'producto-mas-vendido')
            .replace('stockMinimo', 'stock-minimo')
            .replace('cierreCaja', 'cierre-caja')
            .replace('rentabilidadProducto', 'rentabilidad-producto')
            .replace('comparativoVentas', 'comparativo-ventas')
            .replace('kpisNegocio', 'kpis-negocio');
    }

    showScreen(screen) {
        console.log(`📍 Navegando a: ${screen}`);

        // Ocultar todas las pantallas
        ['main-screen', 'operacion-screen', 'supervision-screen', 'gerenciales-screen'].forEach(id => {
            document.getElementById(id)?.classList.add('hidden');
        });

        // Mostrar pantalla seleccionada
        if (screen === 'main') {
            document.getElementById('main-screen')?.classList.remove('hidden');
            return;
        }

        document.getElementById(screen + '-screen')?.classList.remove('hidden');

        // AUTO-CARGAR REPORTE INICIAL
        setTimeout(() => {
            if (screen === 'operacion') {
                this.loadReport('ventas', '');
            } else if (screen === 'supervision') {
                this.loadReport('producto-mas-vendido', 'sup-');
            } else if (screen === 'gerenciales') {
                this.toggleGerencialFilters('rentabilidad-producto');
                this.loadReport('rentabilidad-producto', 'ger-');
            }
        }, 100);
    }

    async loadReport(type, prefix) {
        this.currentReport = type;
        this.currentPrefix = prefix;

        console.log(`📊 Cargando reporte: ${type} (prefijo: ${prefix})`);

        try {
            // Construir URL
            let url = `/api/reportes/${type}`;
            const params = new URLSearchParams();

            // PERÍODO (para reportes de operación y algunos de supervisión)
            if (!type.includes('rentabilidad') && !type.includes('comparativo') && !type.includes('kpis')) {
                const periodSelector = prefix === 'sup-' ? '#cierre-period-selector' : '#period-selector';
                const periodBtn = document.querySelector(`${periodSelector} .tab-button.active`);
                if (periodBtn) {
                    params.append('periodo', periodBtn.getAttribute('data-period') || 'diario');
                }
            }

            // FILTROS GERENCIALES
            if (prefix === 'ger-') {
                if (type === 'rentabilidad-producto') {
                    const limite = document.getElementById('ger-limite')?.value || '20';
                    params.append('limite', limite);
                } else if (type === 'comparativo-ventas') {
                    const tipo = document.getElementById('ger-tipo-comparacion')?.value || 'mensual';
                    params.append('tipo', tipo);
                } else if (type === 'kpis-negocio') {
                    const periodo = document.getElementById('ger-periodo')?.value || 'mes';
                    params.append('periodo', periodo);
                }
            }

            if (params.toString()) {
                url += `?${params.toString()}`;
            }

            console.log(`🌐 URL: ${url}`);

            // FETCH
            const response = await fetch(url, { credentials: 'include' });

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }

            const data = await response.json();
            console.log('📦 Datos recibidos:', data);

            // RENDERIZAR
            this.renderReport(data, type, prefix);

        } catch (error) {
            console.error('❌ Error:', error);
            this.showError(prefix, error.message);
        }
    }

    renderReport(data, type, prefix) {
        console.log(`🎨 Renderizando reporte: ${type}`);

        // ESTADÍSTICAS
        if (data.stats) {
            this.updateStats(prefix, data.stats);
        }

        // GRÁFICO
        if (data.chartData) {
            this.renderChart(data.chartData, type, prefix);
        }

        // TABLA
        const tableData = data.tableData || data.topProductos;
        if (tableData) {
            this.renderTable(tableData, type, prefix);
        }
    }

    updateStats(prefix, stats) {
        const stat1 = document.getElementById(prefix + 'stat-1');
        const stat2 = document.getElementById(prefix + 'stat-2');
        const stat3 = document.getElementById(prefix + 'stat-3');

        if (stat1) stat1.textContent = this.formatNumber(stats.total);
        if (stat2) stat2.textContent = this.formatNumber(stats.count);
        if (stat3) stat3.textContent = this.formatNumber(stats.average);
    }

    renderChart(chartData, type, prefix) {
        const canvas = document.getElementById(prefix + 'main-chart');

        if (!canvas) {
            console.warn(`⚠️ Canvas no encontrado: ${prefix}main-chart`);
            return;
        }

        // Destruir gráfico anterior
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }

        const labels = chartData.labels || [];
        let datasets = [];
        let chartType = 'bar';

        // CIERRE DE CAJA (caso especial con múltiples líneas)
        if (type === 'cierre-caja' && Array.isArray(chartData.data) && chartData.data[0]?.ingresos !== undefined) {
            chartType = 'line';
            datasets = [
                {
                    label: 'Ingresos',
                    data: chartData.data.map(d => d.ingresos || 0),
                    borderColor: '#22c55e',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    tension: 0.4,
                    fill: true
                },
                {
                    label: 'Egresos',
                    data: chartData.data.map(d => d.egresos || 0),
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    tension: 0.4,
                    fill: true
                }
            ];
        } else {
            // GRÁFICO GENÉRICO
            datasets = [{
                label: this.getChartLabel(type),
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
                    legend: { display: true, position: 'top' },
                    tooltip: { enabled: true }
                },
                scales: {
                    y: { beginAtZero: true }
                }
            }
        });

        console.log('📈 Gráfico renderizado correctamente');
    }

    getChartLabel(type) {
        const labels = {
            'ventas': 'Monto Total',
            'compras': 'Monto Total',
            'inventario': 'Stock',
            'producto-mas-vendido': 'Unidades Vendidas',
            'stock-minimo': 'Productos',
            'rentabilidad-producto': 'Rentabilidad',
            'comparativo-ventas': 'Ventas',
            'kpis-negocio': 'Valor'
        };
        return labels[type] || 'Datos';
    }

    renderTable(tableData, type, prefix) {
        const tbody = document.getElementById(prefix + 'table-body');
        const thead = document.getElementById(prefix + 'table-headers');

        if (!tbody) {
            console.warn(`⚠️ Tabla no encontrada: ${prefix}table-body`);
            return;
        }

        // Limpiar tabla
        tbody.innerHTML = '';
        if (thead) thead.innerHTML = '';

        if (!tableData || tableData.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" class="text-center py-8 text-gray-500">No hay datos disponibles</td></tr>';
            return;
        }

        // AUTO-DETECTAR COLUMNAS
        const firstRow = tableData[0];
        const columns = Object.keys(firstRow).map(key => ({
            key: key,
            label: this.formatColumnLabel(key)
        }));

        // RENDERIZAR HEADERS
        if (thead) {
            columns.forEach(col => {
                const th = document.createElement('th');
                th.className = 'px-6 py-3 text-left font-semibold text-gray-700 bg-gray-50';
                th.textContent = col.label;
                thead.appendChild(th);
            });
        }

        // RENDERIZAR ROWS
        tableData.forEach(row => {
            const tr = document.createElement('tr');
            tr.className = 'border-b hover:bg-gray-50 transition-colors';

            columns.forEach(col => {
                const td = document.createElement('td');
                td.className = 'px-6 py-3 text-sm text-gray-700';

                const value = row[col.key];
                td.textContent = this.formatCellValue(value, col.key);

                tr.appendChild(td);
            });

            tbody.appendChild(tr);
        });

        console.log(`📋 Tabla renderizada: ${tableData.length} filas`);
    }

    formatColumnLabel(key) {
        return key
            .replace(/_/g, ' ')
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    formatCellValue(value, columnKey) {
        if (value === null || value === undefined) return '-';

        // Formatear montos
        if (typeof value === 'number' && (
            columnKey.includes('total') ||
            columnKey.includes('monto') ||
            columnKey.includes('precio') ||
            columnKey.includes('saldo') ||
            columnKey.includes('ganancia') ||
            columnKey.includes('costo')
        )) {
            return this.formatCurrency(value);
        }

        // Formatear números
        if (typeof value === 'number') {
            return this.formatNumber(value);
        }

        return value.toString();
    }

    formatNumber(value) {
        if (value === null || value === undefined || isNaN(value)) return '0';
        return Number(value).toLocaleString('es-VE', {
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        });
    }

    formatCurrency(value) {
        if (value === null || value === undefined || isNaN(value)) return 'Bs. 0,00';
        return 'Bs. ' + Number(value).toLocaleString('es-VE', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    showError(prefix, message) {
        const tbody = document.getElementById(prefix + 'table-body');
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="10" class="text-center py-8">
                        <div class="text-red-500">
                            <i class="fas fa-exclamation-circle text-4xl mb-2"></i>
                            <p class="font-semibold">Error al cargar el reporte</p>
                            <p class="text-sm">${message}</p>
                        </div>
                    </td>
                </tr>
            `;
        }
        console.error('❌ Error mostrado al usuario:', message);
    }

    // ===== EXPORTACIÓN A PDF =====
    async exportToPDF() {
        console.log('📄 Generando PDF...');

        try {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // HEADER
            doc.setFontSize(18);
            doc.setTextColor(124, 58, 237); // Purple
            doc.text('Sistema Administrativo Na\'Guara', 105, 20, { align: 'center' });

            // TÍTULO DEL REPORTE
            doc.setFontSize(14);
            doc.setTextColor(0, 0, 0);
            const reportTitle = this.getReportTitle();
            doc.text(`Reporte: ${reportTitle}`, 20, 35);

            // FILTROS APLICADOS
            doc.setFontSize(10);
            doc.setTextColor(100, 100, 100);
            const periodo = this.getCurrentPeriod();
            doc.text(`Período: ${periodo}`, 20, 45);

            const fecha = new Date().toLocaleString('es-VE', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            doc.text(`Generado: ${fecha}`, 20, 52);

            // LÍNEA SEPARADORA
            doc.setDrawColor(124, 58, 237);
            doc.setLineWidth(0.5);
            doc.line(20, 58, 190, 58);

            // TABLA DE DATOS
            const tbody = document.getElementById(this.currentPrefix + 'table-body');
            const thead = document.getElementById(this.currentPrefix + 'table-headers');

            if (tbody && thead) {
                const headers = Array.from(thead.querySelectorAll('th')).map(th => th.textContent);
                const rows = Array.from(tbody.querySelectorAll('tr')).map(tr =>
                    Array.from(tr.querySelectorAll('td')).map(td => td.textContent)
                );

                doc.autoTable({
                    head: [headers],
                    body: rows,
                    startY: 65,
                    styles: {
                        fontSize: 9,
                        cellPadding: 3
                    },
                    headStyles: {
                        fillColor: [124, 58, 237],
                        textColor: 255,
                        fontStyle: 'bold'
                    },
                    alternateRowStyles: {
                        fillColor: [245, 245, 245]
                    }
                });
            }

            // FOOTER
            const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.setTextColor(150, 150, 150);
                doc.text(
                    `Página ${i} de ${pageCount}`,
                    105,
                    doc.internal.pageSize.height - 10,
                    { align: 'center' }
                );
            }

            // GUARDAR
            const filename = `reporte_${this.currentReport}_${Date.now()}.pdf`;
            doc.save(filename);

            console.log(`✅ PDF generado: ${filename}`);

        } catch (error) {
            console.error('❌ Error generando PDF:', error);
            alert('Error al generar el PDF. Verifica que jsPDF esté cargado.');
        }
    }

    getReportTitle() {
        const titles = {
            'ventas': 'Ventas',
            'compras': 'Compras',
            'inventario': 'Inventario',
            'producto-mas-vendido': 'Producto Más Vendido',
            'stock-minimo': 'Productos con Stock Mínimo',
            'cierre-caja': 'Cierre de Caja',
            'rentabilidad-producto': 'Rentabilidad por Producto',
            'comparativo-ventas': 'Comparativo de Ventas',
            'kpis-negocio': 'KPIs del Negocio'
        };
        return titles[this.currentReport] || 'Reporte';
    }

    getCurrentPeriod() {
        const selector = this.currentPrefix === 'sup-' ? '#cierre-period-selector' : '#period-selector';
        const periodBtn = document.querySelector(`${selector} .tab-button.active`);

        if (periodBtn) {
            const period = periodBtn.getAttribute('data-period');
            const periods = { 'diario': 'Diario', 'semanal': 'Semanal', 'mensual': 'Mensual' };
            return periods[period] || 'Personalizado';
        }

        return 'No especificado';
    }
}

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', () => {
    console.log('🎯 DOM Cargado - Iniciando Sistema...');
    window.reportesManager = new ReportesManager();
    console.log('🎉 Sistema de Reportes listo para usar');
});
