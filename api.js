const BASE_URL = "https://jsonplaceholder.typicode.com";

export async function getUsers() {
    const response = await fetch(`${BASE_URL}/users`);
    if (!response.ok) throw new Error("Error al obtener usuarios");
    return await response.json();
}

export async function getPosts(limit = 10) {
    const response = await fetch(`${BASE_URL}/posts?_limit=${limit}`);
    if (!response.ok) throw new Error("Error al obtener publicaciones");
    return await response.json();
}

export async function getPostsByUser(userId) {
    const response = await fetch(`${BASE_URL}/posts?userId=${userId}`);
    if (!response.ok) throw new Error("Error al filtrar publicaciones");
    return await response.json();
}

export async function createPost(nuevoPost) {
    const response = await fetch(`${BASE_URL}/posts`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json; charset=UTF-8"
        },
        body: JSON.stringify(nuevoPost)
    });
    if (!response.ok) throw new Error("Error al crear la publicación");
    return await response.json();
}

export async function createComment(nuevoComentario) {
    const response = await fetch(`${BASE_URL}/comments`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json; charset=UTF-8"
        },
        body: JSON.stringify(nuevoComentario)
    });
    if (!response.ok) throw new Error("Error al enviar el comentario");
    return await response.json();
}