const DB_API_URL = "http://localhost:3001/api";
const API_URL = "https://ABCDE-Agent.KevinGomez.hf.space";

// ========== Tareas ==========

export async function agregarTarea(tarea) {
  const resp = await fetch(`${DB_API_URL}/tasks/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(tarea),
  });
  return await resp.json();
}

export async function actualizarTarea(id, campos) {
  const resp = await fetch(`${DB_API_URL}/tasks/update/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(campos),
  });
  return await resp.json();
}

export async function eliminarTarea(id) {
  const resp = await fetch(`${DB_API_URL}/tasks/delete/${id}`, {
    method: "DELETE",
  });
  return await resp.json();
}

export async function buscarTareas(q) {
  const resp = await fetch(`${DB_API_URL}/tasks/search?q=${encodeURIComponent(q)}`, {
    method: "GET",
  });
  return await resp.json();
}

export async function tareasHoy() {
  const resp = await fetch(`${DB_API_URL}/tasks_today/`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  return await resp.json();
}

export async function buscarTareasPorEstado(estado) {
  const resp = await fetch(`${DB_API_URL}/tasks/estado/${estado}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  return await resp.json();
}

export async function obtenerTareas() {
    const resp = await fetch(`${DB_API_URL}/tasks`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
    });
    return await resp.json();
};

export async function obtenerTareaPorId(id) {
    const resp = await fetch(`${DB_API_URL}/tasks/${id}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
    });
    return await resp.json();
}



// ========== listas de tareas ==========

export async function agregarListaTareas(lista) {
  const resp = await fetch(`${DB_API_URL}/tasks_list/add`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(lista),
  });
  return await resp.json();
}

export async function actualizarListaTareas(id, campos) {
  const resp = await fetch(`${DB_API_URL}/tasks_list/update/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(campos),
  });
  return await resp.json();
}

export async function eliminarListaTareas(id) {
  const resp = await fetch(`${DB_API_URL}/tasks_list/delete/${id}`, {
    method: "DELETE",
  });
  return await resp.json();
}

export async function buscarListasTareas(q) {
  const resp = await fetch(`${DB_API_URL}/tasks_list/search?q=${encodeURIComponent(q)}`, {
    method: "GET",
  });
  return await resp.json();
}

export async function obtenerListasTareas() {
    const resp = await fetch(`${DB_API_URL}/tasks_list`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
    });
    return await resp.json();
};

export async function obtenerListaTareasPorId(id) {
    const resp = await fetch(`${DB_API_URL}/tasks_list/${id}`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
    });
    return await resp.json();
}

// ========== Modelo AI ==========

export async function categorizarTareas(tareas) {
  const resp = await fetch(`${API_URL}/categorizar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tareas }),
  });
  return await resp.json();
}

export async function obtenerHistorialChat() {
  const resp = await fetch(`${DB_API_URL}/chat/history`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  return await resp.json();
}

export async function guardarMensajeChat(mensaje) {
  const resp = await fetch(`${DB_API_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mensaje }),
  });
  return await resp.json();
}

export async function enviarMensaje(mensaje) {
  const resp = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ mensaje }),
  });
  return await resp.json();
}

// ============ Querys ==============

export async function obtenerQuerys(query) {
  const resp = await fetch(`${API_URL}/sql/${query}}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  return await resp.json();
}
console.log("Tareas que caduca hoy: ", await tareasHoy());