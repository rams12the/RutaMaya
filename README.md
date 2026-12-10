# RutaMaya

Sistema de gestión integral para una terminal de autobuses, desarrollado como proyecto ordinario de la materia Administración de Bases de Datos.

## Descripción

El sistema permite administrar rutas, corridas, venta de boletos por tramos, asignación de autobuses y conductores, control de andenes y registro de equipaje.

## Tecnologías

- PostgreSQL
- Docker Compose
- Node.js
- Express
- TypeScript
- TypeORM
- HTML
- CSS
- JavaScript
- DBeaver
- Postman

## Estructura del proyecto

- database: scripts SQL, datos iniciales, triggers, diagrama y pruebas.
- backend: API REST y conexión con PostgreSQL.
- frontend: interfaz gráfica del sistema.

## Configuración de la base de datos

1. Clonar el repositorio.
2. Tener instalado Docker Desktop.
3. Crear el archivo .env utilizando .env.example como referencia.
4. Configurar las credenciales locales.
5. Ejecutar `docker compose up -d`.
6. Comprobar el funcionamiento mediante `docker compose ps`.

## Conexión a PostgreSQL

- Host: localhost
- Puerto: 5432
- Base de datos: rutamaya
- Usuario: rutamaya
- Contraseña: definida en el archivo .env.

## Base de datos

La base de datos está conformada por 22 tablas distribuidas en los siguientes módulos:

- Rutas y corridas.
- Flotilla y conductores.
- Asignaciones y andenes.
- Pasajeros y boletos.
- Tarifas, descuentos, pagos y reembolsos.
- Equipaje e historiales.

## Archivos SQL

- 01_tablas.sql: creación de tablas, relaciones y restricciones.
- seed.sql: carga inicial de catálogos y datos de prueba.
- 04_pruebas.sql: consultas y pruebas de integridad.
- DB_Diagram.txt: modelo entidad-relación en DBML.
- DB_Diagram.png: representación gráfica de la base de datos.
- triggers/: scripts de automatización y validaciones de negocio.
Dockerfile: construye la imagen de PostgreSQL con los permisos necesarios para la carga automática de triggers.

Los scripts de inicialización de PostgreSQL se ejecutan automáticamente cuando se crea un volumen nuevo.

Para reinicializar completamente una base de datos de pruebas se puede utilizar `docker compose down -v` y posteriormente `docker compose up -d --build`.

Advertencia: este procedimiento elimina todos los datos almacenados en el volumen de la base de datos local.

## Trabajo colaborativo

El desarrollo se realiza mediante ramas independientes de GitHub:

- database: estructura de la base de datos.
- boletos: corridas y venta de boletos.
- operaciones: conductores, autobuses, andenes y equipaje.
- frontend: interfaz gráfica e integración.

Los avances se integran a la rama main mediante Pull Requests.