# 💼 Gestor de Talleres y Workshops – Plataforma E‑Learning

## 📋 Información General
- Nombre del aprendiz: Dilan Adarme  
- Fecha: 15/02/2026  
- Dominio Asignado: Plataforma de talleres y workshop  
- Entidad Principal: E‑Learning

## 🎯 Descripción del Proyecto
Aplicación web para gestionar actividades, talleres y workshops en un contexto E‑Learning. Permite a estudiantes y administradores organizar sesiones de aprendizaje, realizar seguimiento del progreso y registrar la entrega de tareas.

El sistema permite:
- Registrar actividades, talleres y workshops con información relevante.
- Clasificarlos por tipo (Actividad, Taller, Workshop) y prioridad.
- Marcar ítems como activos/inactivos.
- Gestionar progreso: Pendiente → En curso → Completado.
- Registrar entregas con enlace opcional (rol estudiante).
- Filtrar por estado, tipo, progreso, relevancia y buscar por texto.
- Visualizar estadísticas generales (total, activas, inactivas y por relevancia).

Tecnología:
- JavaScript moderno (ES2023) sin frameworks.
- Programación funcional e inmutabilidad.
- Uso de métodos modernos: `map`, `filter`, `reduce`, `spread`, `template literals`.

## 🧱 Modelo de Datos del Dominio
Cada elemento de aprendizaje (actividad/taller/workshop) se modela así:

```js
{
  id: String,                 // Identificador único (timestamp-random)
  title: String,              // Título de la actividad/taller/workshop
  description: String,        // Instrucciones, objetivos y entregables
  category: String,           // Categoría fija: 'e-learning'
  type: 'actividad'|'taller'|'workshop', // Tipo del ítem
  priority: 'low'|'medium'|'high',       // Relevancia
  progress: 'pendiente'|'en-curso'|'completado', // Estado de progreso
  submitted: Boolean,         // Indicador de entrega por parte del estudiante
  submitLink: String,         // Enlace opcional a la entrega
  active: Boolean,            // Activo/Inactivo en la plataforma
  createdAt: String           // Fecha de creación (locale)
}
```

## 🔧 Funciones Clave
- Estado y Persistencia: `loadItems`, `saveItems`, `getInitialState`
- CRUD: `createItem`, `updateItem`, `deleteItem`, `toggleItemActive`
- Filtros/Búsqueda: `filterByStatus`, `filterByType`, `filterByProgress`, `filterByPriority`, `searchItems`, `applyFilters`
- Estadísticas: `getStats`, `getItemsByCategory`
- Renderizado: `renderItem`, `renderItems`, `renderStats`

## 👥 Roles
- Administrador: crear, editar y eliminar ítems.
- Estudiante: avanzar progreso y registrar entrega (con enlace opcional).

## 📂 Estructura Principal
- `index.html`: markup de la interfaz.
- `estilos.css`: estilos básicos, diseño centrado y caja organizada.
- `script.js`: lógica de negocio (estado, CRUD, filtros, estadísticas y render).

---
Este gestor se adapta a tu dominio E‑Learning para administrar actividades, talleres y workshops de forma simple y organizada.

