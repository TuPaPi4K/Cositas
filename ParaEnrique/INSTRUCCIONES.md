# INSTRUCCIONES PARA ENRIQUE

## Archivos que necesitas cargar en Reportes.html

Jesús, dile a Enrique que agregue estos scripts en `Reportes.html` **ANTES del cierre de `</body>`**:

```html
<!-- Al final del archivo, antes de </body> -->
<script src="../auth-check.js"></script>
<script src="reportes.js"></script>
<script src="supervision.js"></script>
<script src="gerenciales.js"></script>
</body>
</html>
```

## Archivos creados:

1. **supervision.js** - Maneja los 3 reportes de Supervisión
   - Producto Más Vendido
   - Stock Mínimo
   - Cierre de Caja

2. **gerenciales.js** - Maneja los 3 reportes Gerenciales
   - Rentabilidad por Producto
   - Comparativo de Ventas
   - KPIs del Negocio

## ¿Qué hace cada archivo?

### supervision.js
- ✅ Escucha clics en tabs de Supervisión
- ✅ Carga datos desde el backend (`/api/reportes/producto-mas-vendido`, etc)
- ✅ Muestra gráficos con Chart.js
- ✅ Muestra tablas
- ✅ Exporta a PDF
- ✅ Cambia períodos (Diario/Semanal/Mensual) para Cierre de Caja

### gerenciales.js
- ✅ Escucha clics en tabs Gerenciales
- ✅ Carga datos desde el backend (`/api/reportes/rentabilidad-producto`, etc)
- ✅ Muestra/oculta filtros según reporte
- ✅ Muestra gráficos con Chart.js
- ✅ Muestra tablas
- ✅ Exporta a PDF

## Verificar que el backend ya tiene los endpoints:

El backend (backend/routes/reportes.js) YA TIENE estos 6 endpoints:

**Supervisión:**
- `/api/reportes/producto-mas-vendido`
- `/api/reportes/stock-minimo`
- `/api/reportes/cierre-caja`

**Gerenciales:**
- `/api/reportes/rentabilidad-producto`
- `/api/reportes/comparativo-ventas`
- `/api/reportes/kpis-negocio`

## Prueba rápida:

1. Abre `http://localhost:3000/Reportes/Reportes.html`
2. Clic en "Reportes de Supervisión"
3. Debería cargar "Producto Más Vendido" automáticamente
4. Abre consola (F12) - deberías ver:
   ```
   Inicializando Reportes de Supervisión...
   Cargando reporte: producto-mas-vendido
   URL: /api/reportes/producto-mas-vendido?periodo=mes
   Datos recibidos: {...}
   ``` 

Si ves errores en consola, mándame el mensaje exacto.

## Archivos para enviar a Enrique en .rar:

Comprimir estos archivos:
- ✅ supervision.js
- ✅ gerenciales.js
- ✅ INSTRUCCIONES.md (este archivo)

El resto del sistema (reportes.js para Operación) ya debe estar funcionando.
