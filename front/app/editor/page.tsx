"use client";

import { useEffect, useState } from "react";
import { FiEdit, FiCopy, FiTrash2, FiClock } from "react-icons/fi";

export default function EditorDashboard() {
  const [publicaciones, setPublicaciones] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [catMap, setCatMap] = useState({}); // lookup rápido {id_categoria: nombre}

  const [search, setSearch] = useState("");
  const [filterMine, setFilterMine] = useState(false);

  const [userEmail, setUserEmail] = useState("");

async function fetchMe() {
  try {
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/me`,
      {
        credentials: "include",
      }
    );

    if (!res.ok) throw new Error("No autenticado");

    const user = await res.json();
    setUserEmail(user.email);
  } catch (err) {
    console.error("Error cargando usuario:", err);
  }
}
  // ============================
  // CARGAR DATOS
  // ============================
  useEffect(() => {
    fetchMe();
    fetchPublicaciones();
    fetchCategorias();
  }, []);


async function fetchPublicaciones() {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/publicaciones`,
        {
          credentials: "include",
        }
      );

      const data = await res.json();
      setPublicaciones(data.publicaciones || data || []);
    } catch (e) {
      console.error("Error cargando publicaciones:", e);
    }
  }


  async function fetchCategorias() {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/categorias`,
        {
          credentials: "include",
        }
      );

      const data = await res.json();
      const cats = data.categorias || data || [];

      setCategorias(cats);

      const map = {};
      cats.forEach((c) => {
        map[c.id_categoria] = c.nombre;
      });
      setCatMap(map);

    } catch (e) {
      console.error("Error cargando categorías:", e);
    }
  }


  // ============================
  // ELIMINAR PUBLICACIÓN
  // ============================
  async function deletePublication(id) {
    if (!confirm("¿Eliminar publicación?")) return;

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/publicaciones`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ id_publicacion: id }),
        }
      );

      if (res.ok) {
        setPublicaciones(
          publicaciones.filter((p) => p.id_publicacion !== id)
        );
      }
    } catch (e) {
      console.error("Error eliminando publicación:", e);
    }
  }


  // ============================
  // FILTROS
  // ============================
  const filtered = publicaciones.filter((pub) => {
    const categoriaNombre = catMap[pub.id_categoria] || "Sin categoría";

    const matchText =
      pub.titulo.toLowerCase().includes(search.toLowerCase()) ||
      categoriaNombre.toLowerCase().includes(search.toLowerCase());

    const matchMine = filterMine ? pub.autor_email === userEmail : true;

    return matchText && matchMine;
  });

  // ============================
  // UI
  // ============================
  return (
    <div className="min-h-screen flex bg-gray-100 dark:bg-gray-900">

      {/* SIDEBAR */}
      <aside className="w-64 bg-white dark:bg-gray-800 border-r dark:border-gray-700 p-6">
        <h2 className="text-xl font-bold mb-6 dark:text-white">Teachers’ Room</h2>
        <nav className="space-y-3 dark:text-gray-300">
          <a className="block hover:text-blue-500">Home</a>
          <a className="block text-blue-600 dark:text-blue-400 font-semibold">Publications</a>
          <a className="block hover:text-blue-500">Drafts</a>
          <a className="block hover:text-blue-500">Scheduled</a>
          <a className="block hover:text-blue-500">Archived</a>
        </nav>
      </aside>

      {/* MAIN */}
      <main className="flex-1 p-10">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold dark:text-white">Publications</h1>

          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            New Publication
          </button>
        </div>

        {/* TABS */}
        <div className="flex gap-6 mb-4 dark:text-gray-300">
          <button
            className={`pb-2 border-b-2 ${
              !filterMine ? "border-blue-500 text-blue-600 dark:text-blue-400" : "border-transparent"
            }`}
            onClick={() => setFilterMine(false)}
          >
            All
          </button>

          <button
            className={`pb-2 border-b-2 ${
              filterMine ? "border-blue-500 text-blue-600 dark:text-blue-400" : "border-transparent"
            }`}
            onClick={() => setFilterMine(true)}
          >
            My Publications
          </button>
        </div>

        {/* SEARCH */}
        <input
          type="text"
          placeholder="Search publications by title or category..."
          className="w-full p-2 border rounded mb-5 dark:bg-gray-800 dark:border-gray-600 dark:text-white"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* TABLE */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
          <table className="w-full text-left">
            <thead className="bg-gray-200 dark:bg-gray-700 dark:text-white">
              <tr>
                <th className="p-3">Title</th>
                <th className="p-3">Category</th>
                <th className="p-3">Status</th>
                <th className="p-3">Priority</th>
                <th className="p-3">Validity</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((pub) => (
                <tr key={pub.id_publicacion} className="border-t dark:border-gray-700">
                  <td className="p-3 dark:text-white">{pub.titulo}</td>

                  {/* categoría segura */}
                  <td className="p-3 dark:text-gray-300">
                    {catMap[pub.id_categoria] || "Sin categoría"}
                  </td>

                  <td className="p-3">
                    <span className="px-2 py-1 text-sm rounded bg-green-100 text-green-700">
                      {pub.status || "Published"}
                    </span>
                  </td>

                  <td className="p-3">
                    <span
                      className={`px-2 py-1 text-sm rounded ${
                        pub.prioridad === "High"
                          ? "bg-red-100 text-red-700"
                          : pub.prioridad === "Medium"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-blue-100 text-blue-700"
                      }`}
                    >
                      {pub.prioridad}
                    </span>
                  </td>

                  <td className="p-3 dark:text-gray-300">
                    {pub.fecha_inicio?.slice(0, 10)} → {pub.fecha_fin?.slice(0, 10)}
                  </td>

                  <td className="p-3 flex gap-3 text-lg">
                    <FiEdit className="cursor-pointer hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400" />
                    <FiCopy className="cursor-pointer hover:text-purple-600 dark:text-gray-300 dark:hover:text-purple-400" />
                    <FiClock className="cursor-pointer hover:text-gray-600 dark:text-gray-300 dark:hover:text-gray-400" />
                    <FiTrash2
                      className="cursor-pointer hover:text-red-600 dark:text-gray-300 dark:hover:text-red-500"
                      onClick={() => deletePublication(pub.id_publicacion)}
                    />
                  </td>
                </tr>
              ))}
            </tbody>

          </table>
        </div>

      </main>
    </div>
  );
}
