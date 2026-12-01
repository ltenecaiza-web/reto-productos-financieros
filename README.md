# # Sistema de Gestión de Productos Financieros

Aplicación web desarrollada con Angular para la administración de productos financieros, que permite consultar, buscar, registrar, editar y eliminar productos mediante una interfaz intuitiva y adaptable.

## Tecnologías utilizadas

- **Angular 22**
- **TypeScript**
- **HTML5 y CSS3**
- **Reactive Forms** para la gestión y validación de formularios.
- **Angular Signals** para la gestión reactiva del estado.
- **Vitest** para pruebas unitarias.
- **LocalStorage** para persistencia de información en el navegador.

## Funcionalidades

- **Listado de productos:** visualización de los productos registrados.
- **Búsqueda:** filtrado de productos.
- **Paginación:** selección de 5, 10 o 20 registros por página.
- **Registro:** creación de nuevos productos con validaciones.
- **Edición:** actualización de la información de productos existentes.
- **Eliminación:** confirmación antes de eliminar un producto.
- **Validaciones:** campos obligatorios, longitudes permitidas, identificación única y validación de fechas.
- **Persistencia:** conservación de los registros mediante LocalStorage.

## Validaciones implementadas

- ID obligatorio, entre 3 y 10 caracteres y sin duplicados.
- Nombre obligatorio, entre 5 y 100 caracteres.
- Descripción obligatoria, entre 10 y 200 caracteres.
- Logo obligatorio.
- Fecha de lanzamiento igual o posterior a la fecha actual.
- Fecha de revisión exactamente un año después de la fecha de lanzamiento.

## Instalación y ejecución

### Requisitos previos

- Node.js
- npm
- Angular CLI

### 1. Clonar el repositorio

```bash
git clone https://github.com/ltenecaiza-web/reto-productos-financieros.git
```

### 2. Ingresar al proyecto

```bash
cd reto-productos-financieros
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Ejecutar la aplicación

```bash
ng serve
```

Abrir en el navegador:

```text
http://localhost:4200
```

## Pruebas unitarias

Para ejecutar las pruebas:

```bash
ng test
```

Para ejecutar las pruebas y generar el informe de cobertura:

```bash
ng test --coverage --watch=false
```

### Resultados de cobertura

| Métrica | Cobertura |
|---|---:|
| Statements | 84.02% |
| Branches | 94.16% |
| Functions | 80.28% |
| Lines | 91.13% |

**Pruebas ejecutadas:** 61 pruebas exitosas.

## Persistencia de datos

La aplicación utiliza `LocalStorage` como mecanismo de persistencia local para permitir el registro, consulta, edición y eliminación de productos desde el navegador.

**Nota técnica:** durante el desarrollo se presentaron errores de disponibilidad HTTP 503 en el servicio API proporcionado para la prueba. Por este motivo, se implementó una alternativa local con `LocalStorage`. Esta versión no realiza operaciones contra el servicio API externo.

## Autor

**Leidy Tene**  
Ingeniera en Tecnologías de la Información.

GitHub: [@ltenecaiza-web](https://github.com/ltenecaiza-web)

## Repositorio

[reto-productos-financieros](https://github.com/ltenecaiza-web/reto-productos-financieros)