import { categorizarTareas } from "../lib/AbcdeClient.js";

const form = document.getElementById("formulario");
const pre = document.getElementById("resultado");
const btnSend = document.getElementById("send");
const chatInput = document.getElementById("chat");
const respuesta = document.getElementById("answer");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const tareas = e.target.tareas.value.split("\n");
  const data = await categorizarTareas(tareas);
  pre.innerHTML = JSON.stringify(data, null, 2);
});

btnSend.addEventListener("click", async () => {
  const mensaje = chatInput.value;
  const respuesta = await enviarMensaje(mensaje);
  respuesta.innerHTML = JSON.stringify(respuesta, null, 2);
});
