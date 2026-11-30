import { getUsers, getPosts, getPostsByUser, createPost, createComment } from "./api.js";

window.addEventListener("load", async () => {
    const statusLog = document.getElementById("statusLog");
    const postUserSelect = document.getElementById("postUserSelect");
    const filterUserSelect = document.getElementById("filterUserSelect");
    const postsContainer = document.getElementById("postsContainer");
    const commentsContainer = document.getElementById("commentsContainer");

    let mapaUsuarios = {};

    try {
        const usuarios = await getUsers();
        registrarLog("GET /users -> Lista de usuarios cargada correctamente.");

        usuarios.forEach((user) => {
            mapaUsuarios[user.id] = user.name;

            const optionCrear = new Option(`${user.name} (@${user.username})`, user.id);
            const optionFiltrar = new Option(user.name, user.id);

            postUserSelect.appendChild(optionCrear);
            filterUserSelect.appendChild(optionFiltrar);
        });
    } catch (error) {
        registrarLog(`Error en GET /users: ${error.message}`, "danger");
    }

    await cargarPublicacionesIniciales();

    filterUserSelect.addEventListener("change", async function () {
        const userId = this.value;
        if (userId === "all") {
            await cargarPublicacionesIniciales();
            return;
        }

        try {
            const filtrados = await getPostsByUser(userId);
            registrarLog(`GET /posts?userId=${userId} -> ${filtrados.length} publicaciones encontradas.`);
            renderizarPosts(filtrados);
        } catch (error) {
            registrarLog(`Error al filtrar: ${error.message}`, "danger");
        }
    });

    document.getElementById("btnReloadAll").addEventListener("click", async () => {
        filterUserSelect.value = "all";
        await cargarPublicacionesIniciales();
    });

    document.getElementById("formCreatePost").addEventListener("submit", async function (e) {
        e.preventDefault();

        const payload = {
            userId: Number(postUserSelect.value),
            title: document.getElementById("postTitle").value.trim(),
            body: document.getElementById("postBody").value.trim()
        };

        try {
            const creado = await createPost(payload);
            registrarLog(`POST /posts (201 Created) -> Publicación creada con ID #${creado.id}`, "success");

            const nuevaTarjeta = crearTarjetaPost(creado);
            postsContainer.prepend(nuevaTarjeta);
            this.reset();
        } catch (error) {
            registrarLog(`Error en POST /posts: ${error.message}`, "danger");
        }
    });

    document.getElementById("formCreateComment").addEventListener("submit", async function (e) {
        e.preventDefault();

        const payload = {
            postId: Number(document.getElementById("commentPostId").value),
            name: document.getElementById("commentName").value.trim(),
            email: document.getElementById("commentEmail").value.trim(),
            body: document.getElementById("commentBody").value.trim()
        };

        try {
            const comentarioCreado = await createComment(payload);
            registrarLog(`POST /comments (201 Created) -> Comentario #${comentarioCreado.id} añadido al Post #${comentarioCreado.postId}`, "warning");

            const alertComentario = document.createElement("div");
            alertComentario.className = "alert alert-secondary border-start border-4 border-warning small mb-2";
            alertComentario.innerHTML = `
                <div class="d-flex justify-content-between">
                    <strong>Nuevo comentario en Post #${comentarioCreado.postId}: ${comentarioCreado.name}</strong>
                    <span class="text-muted">${comentarioCreado.email}</span>
                </div>
                <p class="mb-0 mt-1">${comentarioCreado.body}</p>
            `;
            commentsContainer.prepend(alertComentario);
            this.reset();
        } catch (error) {
            registrarLog(`Error en POST /comments: ${error.message}`, "danger");
        }
    });

    async function cargarPublicacionesIniciales() {
        try {
            const posts = await getPosts(10);
            registrarLog(`GET /posts?_limit=10 -> ${posts.length} publicaciones cargadas.`);
            renderizarPosts(posts);
        } catch (error) {
            registrarLog(`Error en GET /posts: ${error.message}`, "danger");
        }
    }

    function renderizarPosts(listaPosts) {
        postsContainer.innerHTML = "";
        listaPosts.forEach((post) => {
            postsContainer.appendChild(crearTarjetaPost(post));
        });
    }

    function crearTarjetaPost(post) {
        const autor = mapaUsuarios[post.userId] || `Usuario #${post.userId}`;
        const card = document.createElement("article");
        card.className = "card border-0 shadow-sm post-card";
        card.innerHTML = `
            <div class="card-body">
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <span class="badge bg-primary">Post #${post.id}</span>
                    <small class="text-muted">Autor: <strong>${autor}</strong></small>
                </div>
                <h2 class="h6 fw-bold text-capitalize mt-2">${post.title}</h2>
                <p class="card-text small text-body-secondary mb-0">${post.body}</p>
            </div>
        `;
        return card;
    }

    function registrarLog(mensaje, tipo = "info") {
        statusLog.className = `alert alert-${tipo} py-2 small`;
        statusLog.textContent = `[${new Date().toLocaleTimeString()}] ${mensaje}`;
    }
});