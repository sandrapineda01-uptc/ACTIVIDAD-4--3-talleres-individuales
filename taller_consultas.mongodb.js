// ============================================================================
// TALLER PRÁCTICO DE BASES DE DATOS NoSQL (MongoDB Atlas)
// Especialización en Ciencia de Datos
// ============================================================================
// Base de datos: ecommerce_taller
// Colecciones:
//   1. clientes:  _id, nombre, email, ciudad, segmento, fecha_registro, direccion {pais, depto}
//   2. ordenes:   _id, id_cliente, fecha_orden, canal_venta, metodo_pago, estado,
//                 tiempo_entrega_dias, items [{id_producto, cantidad, precio_unit}], total_orden, resena
//   3. productos: _id, sku, nombre, categoria, marca, precio_base ("$47.38"), stock,
//                 atributos {color, talla, peso_kg}
//
// URI de conexión (configurar en MongoDB for VS Code):
// mongodb+srv://estudiante_taller:claseIA@cluster0.wrt7oj0.mongodb.net/
// ============================================================================

use('ecommerce_taller');


// ============================================================================
// NIVEL 1: BAJO (Consultas Básicas, Filtros Simples y Proyecciones)
// ============================================================================

// Consulta 1: Inspección inicial de documentos
// Recupera un único documento de cada colección (clientes, ordenes y productos)
// para verificar la estructura real de sus campos y tipos de datos.
// TODO: Escribe tu consulta aquí

db.clientes.findOne();
db.ordenes.findOne();
db.productos.findOne();

// Consulta 2: Filtrado exacto por categoría
// Lista el sku, nombre, marca y stock (excluyendo el _id) de todos los productos
// que pertenecen a la categoría 'Hogar'.
// TODO: Escribe tu consulta aquí

db.productos.find(
    { categoria: 'Hogar' },
    { _id: 0, sku: 1, nombre: 1, marca: 1, stock: 1 }
);


// Consulta 3: Operadores relacionales en inventario
// Encuentra todos los productos cuyo stock sea menor o igual a 15 unidades,
// ordenados de menor a mayor stock.
// TODO: Escribe tu consulta aquí

db.productos.find(
    { stock: { $lte: 15 } }
).sort({ stock: 1 });

// Consulta 4: Filtro múltiple con $in
// Obtén todas las órdenes cuyo estado sea 'Cancelada' o 'Devuelta',
// mostrando únicamente _id, id_cliente, estado y total_orden.
// TODO: Escribe tu consulta aquí

db.ordenes.find(
    { estado: { $in: ['Cancelada', 'Devuelta'] } },
    { id_cliente: 1, estado: 1, total_orden: 1 }
);


// Consulta 5: Detección de valores nulos
// Cuenta cuántos clientes tienen el campo ciudad igual a null o inexistente,
// y muestra los primeros 5 registros encontrados.
// TODO: Escribe tu consulta aquí

db.clientes.countDocuments({ ciudad: null });
db.clientes.find({ ciudad: null }).limit(5);

// Consulta 6: Consultas sobre documentos embebidos (Dot Notation)
// Lista el nombre, email y segmento de todos los clientes cuya dirección
// (direccion.pais) corresponda a 'Colombia' o 'Cuba'.
// TODO: Escribe tu consulta aquí

db.clientes.find(
    { 'direccion.pais': { $in: ['Colombia', 'Cuba'] } },
    { _id: 0, nombre: 1, email: 1, segmento: 1 }
);

// Consulta 7: Búsqueda por atributos anidados
// Encuentra todos los productos de color 'Negro' (atributos.color) y talla 'XL'
// (atributos.talla), ordenados descendentemente por atributos.peso_kg.
// TODO: Escribe tu consulta aquí

db.productos.find(
    { 'atributos.color': 'Negro', 'atributos.talla': 'XL' }
).sort({ 'atributos.peso_kg': -1 });

// Consulta 8: Rangos numéricos y canal de venta
// Recupera las órdenes realizadas por el canal_venta 'Web' cuyo total_orden
// esté estrictamente entre 500 y 1500 dólares.
// TODO: Escribe tu consulta aquí

db.ordenes.find({
    canal_venta: 'Web',
    total_orden: { $gt: 500, $lt: 1500 }
});

// Consulta 9: Expresiones regulares ($regex)
// Busca todos los clientes cuyo correo electrónico (email) pertenezca al
// dominio '@example.net' (sin distinguir mayúsculas o minúsculas).
// TODO: Escribe tu consulta aquí

db.clientes.find({
    email: { $regex: '@example\\.net$', $options: 'i' }
});

// Consulta 10: Paginación y Top-N básico
// Obtén las 10 órdenes con mayor tiempo_entrega_dias, mostrando _id,
// canal_venta, estado y tiempo_entrega_dias.
// TODO: Escribe tu consulta aquí

db.ordenes.find(
    {},
    { canal_venta: 1, estado: 1, tiempo_entrega_dias: 1 }
).sort({ tiempo_entrega_dias: -1 }).limit(10);

// ============================================================================
// NIVEL 2: MEDIO (Consultas en Arreglos, Fechas y Pipelines de Agregación Básicos)
// ============================================================================

// Consulta 11: Filtrado de fechas con ISODate
// Encuentra todas las órdenes realizadas durante el primer trimestre del año 2026
// (entre 2026-01-01 y 2026-03-31), mostrando el total de órdenes encontradas.
// TODO: Escribe tu consulta aquí

db.ordenes.countDocuments({
    fecha_orden: {
        $gte: ISODate('2026-01-01T00:00:00Z'),
        $lte: ISODate('2026-03-31T23:59:59Z')
    }
});


// Consulta 12: Consultas sobre arreglos con $size
// Identifica las órdenes que contienen exactamente 3 productos distintos en su
// arreglo items y cuyo método de pago sea 'Tarjeta'.
// TODO: Escribe tu consulta aquí

db.ordenes.find({
    items: { $size: 3 },
    metodo_pago: 'Tarjeta'
});


// Consulta 13: Uso de $elemMatch en ítems de orden
// Busca las órdenes donde al menos un ítem dentro de items tenga una cantidad
// mayor o igual a 5 unidades y un precio_unit superior a 100.
// TODO: Escribe tu consulta aquí

db.ordenes.find({
    items: {
        $elemMatch: {
            cantidad: { $gte: 5 },
            precio_unit: { $gt: 100 }
        }
    }
});

// Consulta 14: Agregación básica — Ventas por canal y estado
// Utiliza aggregate() para calcular el número total de órdenes, el ingreso total
// ($sum de total_orden) y el ticket promedio ($avg) agrupados por canal_venta y estado.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    {
        $group: {
            _id: { canal: '$canal_venta', estado: '$estado' },
            total_ordenes: { $sum: 1 },
            ingreso_total: { $sum: '$total_orden' },
            ticket_promedio: { $avg: '$total_orden' }
        }
    },
    { $sort: { '_id.canal': 1, ingreso_total: -1 } }
]);

// Consulta 15: Distribución geográfica de clientes
// Agrupa la colección clientes por direccion.pais y segmento para obtener el
// conteo de clientes en cada combinación, ordenado de mayor a menor cantidad.
// TODO: Escribe tu consulta aquí

db.clientes.aggregate([
    {
        $group: {
            _id: { pais: '$direccion.pais', segmento: '$segmento' },
            total_clientes: { $sum: 1 }
        }
    },
    { $sort: { total_clientes: -1 } }
]);


// Consulta 16: Descomposición de arreglos con $unwind
// Descompone el arreglo items de las órdenes (excluyendo las 'Cancelada') para
// calcular las 10 referencias (id_producto) más vendidas según la suma total de cantidad.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $unwind: '$items' },
    {
        $group: {
            _id: '$items.id_producto',
            unidades_vendidas: { $sum: '$items.cantidad' }
        }
    },
    { $sort: { unidades_vendidas: -1 } },
    { $limit: 10 }
]);


// Consulta 17: Tiempos de entrega por método de pago
// Calcula el tiempo de entrega mínimo, promedio y máximo (tiempo_entrega_dias)
// por cada metodo_pago, considerando únicamente órdenes entregadas (no canceladas).
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' }, tiempo_entrega_dias: { $ne: null } } },
    {
        $group: {
            _id: '$metodo_pago',
            tiempo_min: { $min: '$tiempo_entrega_dias' },
            tiempo_promedio: { $avg: '$tiempo_entrega_dias' },
            tiempo_max: { $max: '$tiempo_entrega_dias' }
        }
    }
]);

// Consulta 18: Auditoría de calidad de datos en reseñas
// Calcula qué porcentaje de las órdenes totales tienen el campo resena en null
// frente a las que sí tienen una reseña registrada (usa $cond dentro de $group).
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    {
        $group: {
            _id: null,
            total: { $sum: 1 },
            sin_resena: { $sum: { $cond: [{ $eq: ['$resena', null] }, 1, 0] } },
            con_resena: { $sum: { $cond: [{ $ne: ['$resena', null] }, 1, 0] } }
        }
    },
    {
        $project: {
            _id: 0,
            total: 1,
            porcentaje_sin_resena: { $round: [{ $multiply: [{ $divide: ['$sin_resena', '$total'] }, 100] }, 2] },
            porcentaje_con_resena: { $round: [{ $multiply: [{ $divide: ['$con_resena', '$total'] }, 100] }, 2] }
        }
    }
]);

// Consulta 19: Antigüedad de clientes por año de registro
// Extrae el año de fecha_registro ($year) en la colección clientes y cuenta
// cuántos clientes se registraron por año, ordenando cronológicamente.
// TODO: Escribe tu consulta aquí

db.clientes.aggregate([
    {
        $group: {
            _id: { $year: '$fecha_registro' },
            clientes_registrados: { $sum: 1 }
        }
    },
    { $sort: { _id: 1 } }
]);

// Consulta 20: Valorización de inventario por categoría
// Calcula el stock total disponible y el número de SKUs distintos por categoria
// en productos, filtrando solo categorías con más de 500 unidades en stock.
// TODO: Escribe tu consulta aquí

db.productos.aggregate([
    {
        $group: {
            _id: '$categoria',
            stock_total: { $sum: '$stock' },
            skus_distintos: { $sum: 1 }
        }
    },
    { $match: { stock_total: { $gt: 500 } } },
    { $sort: { stock_total: -1 } }
]);

// ============================================================================
// NIVEL 3: ALTO (Cruces con $lookup, Limpieza de Tipos y Análisis Multidimensional)
// ============================================================================

// Consulta 21: Limpieza de precio_base y cálculo de valor real de inventario
// En productos, precio_base está como texto con símbolo $ (ej. "$47.38").
// Limpia el símbolo $, conviértelo a número ($toDouble) y calcula el valor
// monetario total del inventario (precio_numerico * stock) por categoria.
// TODO: Escribe tu consulta aquí

db.productos.aggregate([
    {
        $addFields: {
            precio_numerico: {
                $toDouble: { $replaceOne: { input: '$precio_base', find: '$', replacement: '' } }
            }
        }
    },
    {
        $group: {
            _id: '$categoria',
            valor_inventario: { $sum: { $multiply: ['$precio_numerico', '$stock'] } }
        }
    },
    { $sort: { valor_inventario: -1 } }
]);

// Consulta 22: Cruce $lookup entre Órdenes y Clientes
// Une ordenes con clientes (id_cliente -> _id) para calcular el gasto total
// acumulado y la cantidad de órdenes por segmento de cliente, excluyendo 'Cancelada'.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
        $lookup: {
            from: 'clientes',
            localField: 'id_cliente',
            foreignField: '_id',
            as: 'cliente_info'
        }
    },
    { $unwind: '$cliente_info' },
    {
        $group: {
            _id: '$cliente_info.segmento',
            gasto_acumulado: { $sum: '$total_orden' },
            cantidad_ordenes: { $sum: 1 }
        }
    },
    { $sort: { gasto_acumulado: -1 } }
]);

// Consulta 23: Ingresos reales por Categoría de Producto
// Realiza un $unwind de ordenes.items, haz un $lookup hacia productos
// (items.id_producto -> _id) y calcula los ingresos brutos (cantidad * precio_unit)
// y unidades vendidas por categoria y marca.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $unwind: '$items' },
    {
        $lookup: {
            from: 'productos',
            localField: 'items.id_producto',
            foreignField: '_id',
            as: 'prod'
        }
    },
    { $unwind: '$prod' },
    {
        $group: {
            _id: { categoria: '$prod.categoria', marca: '$prod.marca' },
            ingresos_brutos: { $sum: { $multiply: ['$items.cantidad', '$items.precio_unit'] } },
            unidades_vendidas: { $sum: '$items.cantidad' }
        }
    },
    { $sort: { ingresos_brutos: -1 } }
]);

// Consulta 24: Top 10 Clientes VIP (Pareto de ingresos)
// Identifica los 10 clientes con mayor facturación histórica (órdenes válidas),
// mostrando _id, nombre, email, direccion.pais, número de órdenes, ticket promedio y gasto total.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
        $group: {
            _id: '$id_cliente',
            numero_ordenes: { $sum: 1 },
            ticket_promedio: { $avg: '$total_orden' },
            gasto_total: { $sum: '$total_orden' }
        }
    },
    { $sort: { gasto_total: -1 } },
    { $limit: 10 },
    {
        $lookup: {
            from: 'clientes',
            localField: '_id',
            foreignField: '_id',
            as: 'cliente'
        }
    },
    { $unwind: '$cliente' },
    {
        $project: {
            nombre: '$cliente.nombre',
            email: '$cliente.email',
            pais: '$cliente.direccion.pais',
            numero_ordenes: 1,
            ticket_promedio: { $round: ['$ticket_promedio', 2] },
            gasto_total: { $round: ['$gasto_total', 2] }
        }
    }
]);

// Consulta 25: Detección de discrepancias de precios (precio_unit vs precio_base)
// Cruza ordenes (desempaquetando items) con productos, convierte precio_base a número
// y detecta los ítems vendidos donde precio_unit difiere en más de un 20% respecto al precio_base.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $unwind: '$items' },
    {
        $lookup: {
            from: 'productos',
            localField: 'items.id_producto',
            foreignField: '_id',
            as: 'prod'
        }
    },
    { $unwind: '$prod' },
    {
        $addFields: {
            precio_base_num: {
                $toDouble: { $replaceOne: { input: '$prod.precio_base', find: '$', replacement: '' } }
            }
        }
    },
    {
        $addFields: {
            variacion_pct: {
                $abs: {
                    $divide: [
                        { $subtract: ['$items.precio_unit', '$precio_base_num'] },
                        '$precio_base_num'
                    ]
                }
            }
        }
    },
    { $match: { variacion_pct: { $gt: 0.20 } } },
    {
        $project: {
            id_orden: '$_id',
            sku: '$prod.sku',
            precio_base_num: 1,
            precio_vendido: '$items.precio_unit',
            variacion_pct: { $round: [{ $multiply: ['$variacion_pct', 100] }, 2] }
        }
    }
]);

// Consulta 26: Análisis de productos sin rotación (Left Anti-Join)
// Utiliza $lookup desde productos hacia ordenes para identificar todos los productos
// (_id, sku, nombre, categoria, stock) que nunca han sido incluidos en ninguna orden.
// TODO: Escribe tu consulta aquí

db.productos.aggregate([
    {
        $lookup: {
            from: 'ordenes',
            localField: '_id',
            foreignField: 'items.id_producto',
            as: 'ordenes_asociadas'
        }
    },
    { $match: { ordenes_asociadas: { $size: 0 } } },
    {
        $project: {
            sku: 1,
            nombre: 1,
            categoria: 1,
            stock: 1
        }
    }
]);

// Consulta 27: Tasa de cancelación por país y canal de venta
// Une ordenes con clientes y calcula, para cada direccion.pais y canal_venta,
// el total de órdenes, el total de órdenes 'Cancelada' y el porcentaje de cancelación.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    {
        $lookup: {
            from: 'clientes',
            localField: 'id_cliente',
            foreignField: '_id',
            as: 'cliente'
        }
    },
    { $unwind: '$cliente' },
    {
        $group: {
            _id: { pais: '$cliente.direccion.pais', canal: '$canal_venta' },
            total_ordenes: { $sum: 1 },
            canceladas: { $sum: { $cond: [{ $eq: ['$estado', 'Cancelada'] }, 1, 0] } }
        }
    },
    {
        $project: {
            total_ordenes: 1,
            canceladas: 1,
            tasa_cancelacion_pct: {
                $round: [{ $multiply: [{ $divide: ['$canceladas', '$total_ordenes'] }, 100] }, 2]
            }
        }
    },
    { $sort: { tasa_cancelacion_pct: -1 } }
]);

// Consulta 28: Análisis de estacionalidad mensual (Series de Tiempo)
// Agrupa las órdenes válidas por año y mes ($dateToString con formato "%Y-%m" sobre fecha_orden),
// calculando ingresos totales, número de órdenes y clientes únicos ($addToSet + $size) por mes.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
        $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$fecha_orden' } },
            ingresos_totales: { $sum: '$total_orden' },
            numero_ordenes: { $sum: 1 },
            clientes_set: { $addToSet: '$id_cliente' }
        }
    },
    {
        $project: {
            ingresos_totales: { $round: ['$ingresos_totales', 2] },
            numero_ordenes: 1,
            clientes_unicos: { $size: '$clientes_set' }
        }
    },
    { $sort: { _id: 1 } }
]);

// Consulta 29: Perfilamiento físico de envíos por categoría
// Calcula el peso total enviado (items.cantidad * productos.atributos.peso_kg)
// y el tiempo promedio de entrega por categoria de producto.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $unwind: '$items' },
    {
        $lookup: {
            from: 'productos',
            localField: 'items.id_producto',
            foreignField: '_id',
            as: 'prod'
        }
    },
    { $unwind: '$prod' },
    {
        $group: {
            _id: '$prod.categoria',
            peso_total_kg: { $sum: { $multiply: ['$items.cantidad', '$prod.atributos.peso_kg'] } },
            tiempo_entrega_promedio: { $avg: '$tiempo_entrega_dias' }
        }
    },
    { $sort: { peso_total_kg: -1 } }
]);

// Consulta 30: Consultas multifacéticas con $facet
// En una sola ejecución sobre ordenes, utiliza $facet para obtener simultáneamente:
// (a) Top 5 métodos de pago por ingreso,
// (b) Distribución de órdenes por estado, y
// (c) Estadísticas generales (mínimo, promedio, máximo y $stdDevPop) de total_orden.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    {
        $facet: {
            top_5_metodos_pago: [
                { $match: { estado: { $ne: 'Cancelada' } } },
                { $group: { _id: '$metodo_pago', ingreso: { $sum: '$total_orden' } } },
                { $sort: { ingreso: -1 } },
                { $limit: 5 }
            ],
            distribucion_estados: [
                { $group: { _id: '$estado', cantidad: { $sum: 1 } } },
                { $sort: { cantidad: -1 } }
            ],
            estadisticas_generales: [
                {
                    $group: {
                        _id: null,
                        minimo: { $min: '$total_orden' },
                        promedio: { $avg: '$total_orden' },
                        maximo: { $max: '$total_orden' },
                        desviacion_std: { $stdDevPop: '$total_orden' }
                    }
                }
            ]
        }
    }
]);

// ============================================================================
// NIVEL 4: MUY ALTO (Analítica Avanzada, Funciones de Ventana, RFM y ML)
// ============================================================================

// Consulta 31: Funciones de ventana ($setWindowFields) — Ingresos acumulados y ranking
// Calcula los ingresos mensuales totales y utiliza $setWindowFields para obtener:
// (a) el acumulado histórico móvil (running total) de ingresos y
// (b) el promedio móvil de ventas de los últimos 3 meses.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
        $group: {
            _id: { $dateToString: { format: '%Y-%m', date: '$fecha_orden' } },
            ingresos_mes: { $sum: '$total_orden' }
        }
    },
    {
        $setWindowFields: {
            sortBy: { _id: 1 },
            output: {
                acumulado_historico: {
                    $sum: '$ingresos_mes',
                    window: { documents: ['unbounded', 'current'] }
                },
                promedio_movil_3m: {
                    $avg: '$ingresos_mes',
                    window: { documents: [-2, 0] }
                }
            }
        }
    }
]);

// Consulta 32: Ranking de productos dentro de cada categoría ($denseRank)
// Calcula el ingreso total por producto y utiliza $setWindowFields particionando por categoria
// para asignar un ranking ($denseRank) y el porcentaje que representa sobre el total de su categoría.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $unwind: '$items' },
    {
        $lookup: {
            from: 'productos',
            localField: 'items.id_producto',
            foreignField: '_id',
            as: 'prod'
        }
    },
    { $unwind: '$prod' },
    {
        $group: {
            _id: { categoria: '$prod.categoria', producto: '$prod.nombre' },
            ingreso_producto: { $sum: { $multiply: ['$items.cantidad', '$items.precio_unit'] } }
        }
    },
    {
        $setWindowFields: {
            partitionBy: '$_id.categoria',
            sortBy: { ingreso_producto: -1 },
            output: {
                ranking_categoria: { $denseRank: {} },
                total_categoria: {
                    $sum: '$ingreso_producto',
                    window: { documents: ['unbounded', 'unbounded'] }
                }
            }
        }
    },
    {
        $project: {
            categoria: '$_id.categoria',
            producto: '$_id.producto',
            ingreso_producto: { $round: ['$ingreso_producto', 2] },
            ranking_categoria: 1,
            participacion_pct: {
                $round: [{ $multiply: [{ $divide: ['$ingreso_producto', '$total_categoria'] }, 100] }, 2]
            }
        }
    }
]);

// Consulta 33: Segmentación de Clientes RFM (Recency, Frequency, Monetary)
// Sobre órdenes válidas calcula para cada cliente: Recency (días desde última compra hasta fecha máxima
// usando $dateDiff), Frequency (órdenes) y Monetary (gasto total), y clasifica en Alto, Medio, Bajo ($bucket/$switch).
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
        $group: {
            _id: '$id_cliente',
            ultima_compra: { $max: '$fecha_orden' },
            frequency: { $sum: 1 },
            monetary: { $sum: '$total_orden' }
        }
    },
    {
        $setWindowFields: {
            output: {
                fecha_max_global: {
                    $max: '$ultima_compra',
                    window: { documents: ['unbounded', 'unbounded'] }
                }
            }
        }
    },
    {
        $addFields: {
            recency_dias: {
                $dateDiff: { startDate: '$ultima_compra', endDate: '$fecha_max_global', unit: 'day' }
            }
        }
    },
    {
        $addFields: {
            nivel_valor: {
                $switch: {
                    branches: [
                        { case: { $and: [{ $lte: ['$recency_dias', 60] }, { $gte: ['$frequency', 4] }, { $gte: ['$monetary', 1500] }] }, then: 'Alto' },
                        { case: { $and: [{ $lte: ['$recency_dias', 150] }, { $gte: ['$frequency', 2] }] }, then: 'Medio' }
                    ],
                    default: 'Bajo'
                }
            }
        }
    }
]);

// Consulta 34: Análisis de Cohortes de Retención por Año de Registro
// Cruza clientes y ordenes para agrupar clientes por año de registro (cohorte) y calcular
// cuántos clientes de esa cohorte realizaron compras en cada año calendario posterior.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
        $lookup: {
            from: 'clientes',
            localField: 'id_cliente',
            foreignField: '_id',
            as: 'cliente'
        }
    },
    { $unwind: '$cliente' },
    {
        $group: {
            _id: {
                cohorte_registro: { $year: '$cliente.fecha_registro' },
                anio_compra: { $year: '$fecha_orden' }
            },
            clientes_activos: { $addToSet: '$id_cliente' }
        }
    },
    {
        $project: {
            cohorte_registro: '$_id.cohorte_registro',
            anio_compra: '$_id.anio_compra',
            cantidad_clientes_retenidos: { $size: '$clientes_activos' }
        }
    },
    { $sort: { cohorte_registro: 1, anio_compra: 1 } }
]);

// Consulta 35: Market Basket Analysis (Pares de productos comprados juntos)
// En órdenes con 2 o más ítems distintos, genera combinaciones de pares de id_producto
// comprados en la misma orden ($reduce o doble $unwind con prodA < prodB) para hallar los 10 pares más frecuentes.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $match: { 'items.1': { $exists: true } } },
    {
        $project: {
            productos_unicos: { $setUnion: ['$items.id_producto', []] }
        }
    },
    { $unwind: '$productos_unicos' },
    {
        $group: {
            _id: '$_id',
            prods: { $push: '$productos_unicos' }
        }
    },
    { $unwind: '$prods' },
    {
        $lookup: {
            from: 'ordenes',
            localField: '_id',
            foreignField: '_id',
            as: 'orden_orig'
        }
    },
    { $unwind: '$orden_orig' },
    { $unwind: '$orden_orig.items' },
    {
        $match: {
            $expr: { $lt: ['$prods', '$orden_orig.items.id_producto'] }
        }
    },
    {
        $group: {
            _id: { prodA: '$prods', prodB: '$orden_orig.items.id_producto' },
            frecuencia_juntos: { $sum: 1 }
        }
    },
    { $sort: { frecuencia_juntos: -1 } },
    { $limit: 10 }
]);

// Consulta 36: Tiempo promedio entre compras sucesivas por cliente (Inter-purchase Time)
// Ordena las compras de cada cliente cronológicamente y usa $setWindowFields con $shift
// para obtener la fecha de la orden anterior, calculando el promedio de días entre compras.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
        $setWindowFields: {
            partitionBy: '$id_cliente',
            sortBy: { fecha_orden: 1 },
            output: {
                fecha_anterior: {
                    $shift: { output: '$fecha_orden', by: -1 }
                }
            }
        }
    },
    { $match: { fecha_anterior: { $ne: null } } },
    {
        $addFields: {
            dias_entre_compras: {
                $dateDiff: { startDate: '$fecha_anterior', endDate: '$fecha_orden', unit: 'day' }
            }
        }
    },
    {
        $group: {
            _id: '$id_cliente',
            promedio_dias_recompra: { $avg: '$dias_entre_compras' },
            transiciones: { $sum: 1 }
        }
    },
    { $sort: { promedio_dias_recompra: 1 } }
]);

// Consulta 37: Detección de anomalías en órdenes (Z-Score por segmento)
// Calcula la media y desviación estándar de total_orden por segmento de cliente y etiqueta
// como 'Anomalía' aquellas órdenes cuyo total_orden supere en más de 2.5 desviaciones estándar la media.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    {
        $lookup: {
            from: 'clientes',
            localField: 'id_cliente',
            foreignField: '_id',
            as: 'cliente'
        }
    },
    { $unwind: '$cliente' },
    {
        $setWindowFields: {
            partitionBy: '$cliente.segmento',
            output: {
                media_segmento: { $avg: '$total_orden', window: { documents: ['unbounded', 'unbounded'] } },
                std_segmento: { $stdDevPop: '$total_orden', window: { documents: ['unbounded', 'unbounded'] } }
            }
        }
    },
    {
        $addFields: {
            z_score: {
                $cond: [
                    { $gt: ['$std_segmento', 0] },
                    { $divide: [{ $subtract: ['$total_orden', '$media_segmento'] }, '$std_segmento'] },
                    0
                ]
            }
        }
    },
    {
        $addFields: {
            etiqueta: { $cond: [{ $gt: ['$z_score', 2.5] }, 'Anomalía', 'Normal'] }
        }
    },
    { $match: { etiqueta: 'Anomalía' } }
]);

// Consulta 38: Auditoría de integridad referencial y consistencia financiera
// Verifica en un solo pipeline si existen: (a) órdenes cuyo total_orden no coincida con la suma
// de cantidad * precio_unit de sus items (tolerancia > 0.01), y (b) órdenes cuyo id_cliente no exista en clientes.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    {
        $facet: {
            inconsistencias_financieras: [
                {
                    $addFields: {
                        suma_calculada: {
                            $reduce: {
                                input: '$items',
                                initialValue: 0,
                                in: { $add: ['$$value', { $multiply: ['$$this.cantidad', '$$this.precio_unit'] }] }
                            }
                        }
                    }
                },
                {
                    $addFields: {
                        diferencia: { $abs: { $subtract: ['$total_orden', '$suma_calculada'] } }
                    }
                },
                { $match: { diferencia: { $gt: 0.01 } } },
                { $project: { total_orden: 1, suma_calculada: 1, diferencia: 1 } }
            ],
            clientes_huerfanos: [
                {
                    $lookup: {
                        from: 'clientes',
                        localField: 'id_cliente',
                        foreignField: '_id',
                        as: 'cliente_existe'
                    }
                },
                { $match: { cliente_existe: { $size: 0 } } },
                { $project: { id_cliente: 1, fecha_orden: 1, total_orden: 1 } }
            ]
        }
    }
]);

// Consulta 39: Análisis de elasticidad y descuento implícito
// Para cada producto, compara el precio_unit efectivo frente a su precio_base limpio,
// calculando el descuento promedio otorgado ((precio_base - precio_unit) / precio_base) y su correlación con unidades vendidas.
// TODO: Escribe tu consulta aquí

db.ordenes.aggregate([
    { $match: { estado: { $ne: 'Cancelada' } } },
    { $unwind: '$items' },
    {
        $lookup: {
            from: 'productos',
            localField: 'items.id_producto',
            foreignField: '_id',
            as: 'prod'
        }
    },
    { $unwind: '$prod' },
    {
        $addFields: {
            precio_base_num: {
                $toDouble: { $replaceOne: { input: '$prod.precio_base', find: '$', replacement: '' } }
            }
        }
    },
    {
        $addFields: {
            descuento_pct: {
                $divide: [{ $subtract: ['$precio_base_num', '$items.precio_unit'] }, '$precio_base_num']
            }
        }
    },
    {
        $group: {
            _id: '$prod._id',
            nombre: { $first: '$prod.nombre' },
            descuento_promedio_pct: { $avg: '$descuento_pct' },
            unidades_totales: { $sum: '$items.cantidad' },
            transacciones: { $sum: 1 }
        }
    },
    { $sort: { descuento_promedio_pct: -1 } }
]);

// Consulta 40: Ingeniería de Características (ABT) para Modelo Predictivo
// Genera un dataset a nivel de cliente (_id) con variables demográficas (segmento, pais, antiguedad_dias),
// transaccionales (total_ordenes, tasa_cancelacion, gasto_total, ticket_promedio, tiempo_entrega_promedio),
// de diversidad (categorias_distintas_compradas, canal_preferido) y churn_flag (1 si >180 días sin comprar, 0 si no).
// TODO: Escribe tu consulta aquí

db.clientes.aggregate([
    {
        $lookup: {
            from: 'ordenes',
            localField: '_id',
            foreignField: 'id_cliente',
            as: 'ordenes'
        }
    },
    {
        $addFields: {
            ordenes_validas: {
                $filter: { input: '$ordenes', as: 'o', cond: { $ne: ['$$o.estado', 'Cancelada'] } }
            },
            total_ordenes: { $size: '$ordenes' },
            ordenes_canceladas: {
                $size: {
                    $filter: { input: '$ordenes', as: 'o', cond: { $eq: ['$$o.estado', 'Cancelada'] } }
                }
            }
        }
    },
    {
        $addFields: {
            ultima_fecha_compra: { $max: '$ordenes_validas.fecha_orden' },
            gasto_total: { $sum: '$ordenes_validas.total_orden' },
            ticket_promedio: { $ifNull: [{ $avg: '$ordenes_validas.total_orden' }, 0] },
            tiempo_entrega_promedio: { $ifNull: [{ $avg: '$ordenes_validas.tiempo_entrega_dias' }, 0] },
            tasa_cancelacion: {
                $cond: [
                    { $gt: ['$total_ordenes', 0] },
                    { $divide: ['$ordenes_canceladas', '$total_ordenes'] },
                    0
                ]
            }
        }
    },
    {
        $unwind: { path: '$ordenes_validas', preserveNullAndEmptyArrays: true }
    },
    {
        $unwind: { path: '$ordenes_validas.items', preserveNullAndEmptyArrays: true }
    },
    {
        $lookup: {
            from: 'productos',
            localField: 'ordenes_validas.items.id_producto',
            foreignField: '_id',
            as: 'prod_info'
        }
    },
    {
        $group: {
            _id: '$_id',
            segmento: { $first: '$segmento' },
            pais: { $first: '$direccion.pais' },
            fecha_registro: { $first: '$fecha_registro' },
            total_ordenes: { $first: '$total_ordenes' },
            tasa_cancelacion: { $first: '$tasa_cancelacion' },
            gasto_total: { $first: '$gasto_total' },
            ticket_promedio: { $first: '$ticket_promedio' },
            tiempo_entrega_promedio: { $first: '$tiempo_entrega_promedio' },
            ultima_fecha_compra: { $first: '$ultima_fecha_compra' },
            categorias_set: { $addToSet: { $arrayElemAt: ['$prod_info.categoria', 0] } },
            canales_lista: { $push: '$ordenes_validas.canal_venta' }
        }
    },
    {
        $setWindowFields: {
            output: {
                fecha_corte_dataset: {
                    $max: '$ultima_fecha_compra',
                    window: { documents: ['unbounded', 'unbounded'] }
                }
            }
        }
    },
    {
        $project: {
            segmento: 1,
            pais: 1,
            antiguedad_dias: {
                $dateDiff: { startDate: '$fecha_registro', endDate: '$fecha_corte_dataset', unit: 'day' }
            },
            total_ordenes: 1,
            tasa_cancelacion: { $round: ['$tasa_cancelacion', 4] },
            gasto_total: { $round: ['$gasto_total', 2] },
            ticket_promedio: { $round: ['$ticket_promedio', 2] },
            tiempo_entrega_promedio: { $round: ['$tiempo_entrega_promedio', 2] },
            categorias_distintas_compradas: {
                $size: {
                    $filter: { input: '$categorias_set', as: 'c', cond: { $ne: ['$$c', null] } }
                }
            },
            canal_preferido: { $ifNull: [{ $arrayElemAt: ['$canales_lista', 0] }, 'Sin compras'] },
            churn_flag: {
                $cond: [
                    {
                        $or: [
                            { $eq: ['$ultima_fecha_compra', null] },
                            {
                                $gt: [
                                    { $dateDiff: { startDate: '$ultima_fecha_compra', endDate: '$fecha_corte_dataset', unit: 'day' } },
                                    180
                                ]
                            }
                        ]
                    },
                    1,
                    0
                ]
            }
        }
    }
]);