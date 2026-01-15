---
description: Cómo subir el proyecto a GitHub
---

Este documento te guiará paso a paso para subir tu código de Liderazgo Situacional a un repositorio de GitHub.

### 1. Inicializar Git Localmente
Primero, debes preparar tu carpeta local para usar Git. Ejecuta estos comandos en tu terminal dentro de la carpeta del proyecto:

```bash
# Inicializar el repositorio
git init

# Agregar todos los archivos
git add .

# Crear el primer commit
git commit -m "Initial commit: Liderazgo Situacional App"
```

### 2. Crear un Repositorio en GitHub
1. Ve a [github.com/new](https://github.com/new).
2. Ponle un nombre (ej: `liderazgo-situacional`).
3. Déjalo como **Public** o **Private** según prefieras.
4. **IMPORTANTE**: No marques las casillas de "Add a README", ".gitignore" o "License", ya que subiremos archivos que ya existen.
5. Haz clic en **Create repository**.

### 3. Vincular y Subir
GitHub te mostrará una página con comandos. Solo necesitas ejecutar estos tres (reemplaza `TU_USUARIO` y `TU_REPO` con los tuyos):

```bash
# Cambiar la rama principal a 'main'
git branch -M main

# Agregar la dirección de tu repo en GitHub como 'remote'
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git

# Subir los archivos
git push -u origin main
```

### 4. (Opcional) GitHub Pages
Si quieres que la aplicación sea pública y se pueda usar desde un link:
1. En tu repositorio de GitHub, ve a **Settings** > **Pages**.
2. En "Branch", selecciona **main** y la carpeta **/(root)**.
3. Haz clic en **Save**.
4. ¡En un par de minutos tu app estará online en `https://TU_USUARIO.github.io/TU_REPO/`!
