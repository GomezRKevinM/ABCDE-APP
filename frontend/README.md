
# OpTime (ABCDE-APP)

> Optimiza tu tiempo y gestiona tus tareas de forma inteligente con IA.

## Descripción

OpTime es una aplicación de productividad que permite crear, organizar, categorizar y gestionar tareas de manera eficiente. Incorpora un chat con IA para ayudarte a clasificar tareas y mejorar tu organización diaria. El sistema está construido con Electron, Astro, TailwindCSS, Express y SQLite.

## Características principales

- Gestión de tareas por estado: pendientes, en curso, completadas.
- Listas de tareas personalizables.
- Chat IA para ayuda y categorización automática.
- Interfaz moderna y responsiva.
- Persistencia local con SQLite.
- Integración con Electron para escritorio.

## Estructura del Proyecto

```
ABCDE-APP/
├── main.js              # Entrada principal de Electron
├── server.js            # API REST con Express y SQLite
├── preload.js           # Preload para Electron
├── frontend/            # Aplicación web (Astro + Tailwind)
│   ├── src/
│   │   ├── Components/  # Componentes Astro (Chat, Nav, etc)
│   │   ├── Layout/      # Layout principal
│   │   ├── lib/         # Lógica de cliente y utilidades
│   │   ├── pages/       # Páginas (tareas, chat, ayuda, etc)
│   │   └── styles/      # Estilos globales
│   ├── public/          # Recursos estáticos
│   ├── package.json     # Configuración frontend
│   └── ...
├── package.json         # Configuración general y scripts
└── ...
```

## Instalación y ejecución

1. Clona el repositorio:
	```sh
	git clone https://github.com/GomezRKevinM/ABCDE-APP.git
	cd ABCDE-APP
	```
2. Instala las dependencias principales:
	```sh
	npm install
	cd frontend && npm install && cd ..
	```
3. Inicia la aplicación en modo desarrollo:
	```sh
	npm run dev
	```
	Esto iniciará el backend (Express/SQLite), el frontend (Astro) y la app de escritorio (Electron).

## Scripts útiles

| Comando                | Acción                                      |
|------------------------|---------------------------------------------|
| `npm run dev`          | Inicia todo el entorno en modo desarrollo   |
| `npm start`            | Solo inicia la app Electron                 |
| `npm run express`      | Solo inicia el backend Express              |
| `npm run build`        | Compila el frontend para producción         |

## Tecnologías utilizadas

- **Electron**: Aplicación de escritorio multiplataforma
- **Astro**: Framework web moderno para el frontend
- **TailwindCSS**: Utilidades CSS para estilos rápidos y responsivos
- **Express**: API REST para lógica de negocio y persistencia
- **SQLite**: Base de datos local ligera
- **OpenAI API**: (opcional) para funciones de IA

## Estructura de carpetas clave (frontend)

```
frontend/
├── src/
│   ├── Components/   # Componentes UI reutilizables
│   ├── Layout/       # Layouts de página
│   ├── lib/          # Lógica de cliente, API, IA
│   ├── pages/        # Páginas principales (tareas, chat, etc)
│   └── styles/       # Estilos globales
├── public/           # Imágenes, íconos, etc.
├── package.json      # Scripts y dependencias
└── ...
```

## API y Backend

El backend expone endpoints REST para gestionar tareas, listas y mensajes de chat. Se encuentra en `server.js` y utiliza SQLite para persistencia.

## Personalización

Puedes modificar los componentes en `frontend/src/Components/` y los estilos en `frontend/src/styles/global.css` para adaptar la app a tus necesidades.

## Autor y contacto

- Kevin Gómez, Gary Castaño y Maruo Anaya
- [GitHub](https://github.com/GomezRKevinM)
- kevingomez.dev@gmail.com

---
¡Contribuciones y sugerencias son bienvenidas!
