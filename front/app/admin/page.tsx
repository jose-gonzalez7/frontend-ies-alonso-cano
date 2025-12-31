"use client";
import { useEffect, useState } from "react";

export default function AdminDashboard() {
  // Actividad reciente
  const recentActivity = [
    { user: "Ethan Harper", action: "Created new category 'Science'", timestamp: "2024-01-15 10:30" },
    { user: "Olivia Bennett", action: "Updated user profile for Liam Carter", timestamp: "2024-01-14 15:45" },
    { user: "Noah Thompson", action: "Added new screen 'Library'", timestamp: "2024-01-14 09:20" },
    { user: "Ava Mitchell", action: "Deleted category 'History'", timestamp: "2024-01-13 17:10" },
    { user: "Lucas Foster", action: "Modified screen settings for 'Cafeteria'", timestamp: "2024-01-13 11:55" },
  ];

  // Estados principales
  const [users, setUsers] = useState([]);
  const [categorias, setCategorias] = useState([]);

  // Modal añadir usuario
  const [showAddModal, setShowAddModal] = useState(false);

  const [newUser, setNewUser] = useState({
    nombre: "",
    email: "",
    password: "",
    rol: ""
  });

  // Estados para CRUD de categorías
    const [showAddCatModal, setShowAddCatModal] = useState(false);
    const [showEditCatModal, setShowEditCatModal] = useState(false);

    const [newCat, setNewCat] = useState({
    id_categoria: "",
    nombre: ""
    });

    // Categoría seleccionada para editar
    const [editingCat, setEditingCat] = useState(null);

  // ================================
  //      OBTENER DATOS INICIALES
  // ================================

  useEffect(() => {
    async function fetchUsers() {
      try {

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/usuarios/admin`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await res.json();
        if (res.ok) setUsers(data.users || []);
      } catch (error) {
        console.error("Error cargando usuarios:", error);
      }
    }

    async function fetchCategorias() {
      try {

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/categorias`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        const data = await res.json();
        console.log("🔥 RAW RESPONSE:", data);
    console.log("Es array? data:", Array.isArray(data));
    console.log("Es array? data.categorias:", Array.isArray(data?.categorias));
        setCategorias(data.categorias || data || []);
      } catch (error) {
        console.error("Error cargando categorías:", error);
      }
    }

    fetchUsers();
    fetchCategorias();
  }, []);

  // ================================
  //      CREAR USUARIO
  // ================================
  async function createUser() {
    try {

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/usuarios`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            nombre: newUser.nombre,
            email: newUser.email,
            contraseña: newUser.password,
            rol: newUser.rol,
          }),
        }
      );

      const data = await res.json();

      if (res.ok) {
        setUsers([...users, data.user]);
        setNewUser({ nombre: "", email: "", password: "", rol: "" });
        setShowAddModal(false);
      } else {
        alert(data.message || "Error al crear usuario");
      }
    } catch (error) {
      console.error("Error al crear usuario:", error);
    }
  }

  // ================================
  //      ELIMINAR USUARIO
  // ================================
  async function deleteUser(email) {
    if (!confirm(`¿Eliminar a ${email}?`)) return;

    try {

      const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_URL}/api/usuarios`,
      {
        method: "DELETE",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      }
    );

      if (res.ok) {
        setUsers(users.filter((u) => u.email !== email));
      }
    } catch (error) {
      console.error("Error eliminando usuario:", error);
    }
  }

  async function createCategory() {
    try {

        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categorias`, {
        method: "POST",
        credentials: "include",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({
            id_categoria: newCat.id_categoria,
            nombre: newCat.nombre,
        }),
        });

        const data = await res.json();
        console.log("Respuesta crear categoría:", data);

        if (res.ok) {
            // agregamos la categoria nueva
            setCategorias([...categorias, data]);

            // limpiamos formulario
            setNewCat({ id_categoria: "", nombre: "" });
            setShowAddCatModal(false);
        } else {
            alert(data.message || "Error al crear categoría");
        }
    } catch (error) {
        console.error("Error al crear categoría:", error);
    }
    }



    async function editCategory() {
        try {
            const token = getCookie("token");

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categorias`, {
            method: "PUT",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                id_categoria: editingCat.id_categoria,
                nombre: editingCat.nombre
            })
            });

            const data = await res.json();

            if (res.ok) {
            // Actualiza lista
            setCategorias(
                categorias.map((c) =>
                c.id_categoria === editingCat.id_categoria ? { ...c, nombre: editingCat.nombre } : c
                )
            );

            setShowEditCatModal(false);
            } else {
            alert(data.message || "Error al editar categoría");
            }

        } catch (error) {
            console.error("Error editando categoría:", error);
        }
    }

    async function deleteCategory(id_categoria) {
        if (!confirm(`¿Eliminar la categoría ${id_categoria}?`)) return;

        try {

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/categorias`, {
            method: "DELETE",
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ id_categoria })
            });
            if (res.ok) {
            setCategorias(categorias.filter((c) => c.id_categoria !== id_categoria));
            }
        } catch (error) {
            console.error("Error eliminando categoría:", error);
        }
    }




  // ================================
  //      UI COMPLETA
  // ================================

  return (
    <>
      {/* MODAL AÑADIR USUARIO */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg w-96 shadow-xl">
            <h2 className="text-xl font-bold mb-4 dark:text-white">Añadir Usuario</h2>

            <div className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="Nombre"
                className="p-2 rounded border dark:bg-gray-700 dark:text-white"
                value={newUser.nombre}
                onChange={(e) => setNewUser({ ...newUser, nombre: e.target.value })}
              />

              <input
                type="email"
                placeholder="Email"
                className="p-2 rounded border dark:bg-gray-700 dark:text-white"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              />

              <input
                type="password"
                placeholder="Contraseña"
                className="p-2 rounded border dark:bg-gray-700 dark:text-white"
                value={newUser.password}
                onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
              />

              <select
                className="p-2 rounded border dark:bg-gray-700 dark:text-white"
                value={newUser.rol}
                onChange={(e) => setNewUser({ ...newUser, rol: e.target.value })}
              >
                <option value="">Seleccionar rol</option>
                <option value="profesor">Profesor</option>
                <option value="editor">Editor</option>
              </select>
            </div>

            <div className="flex justify-end gap-3 mt-4">
              <button className="px-4 py-2 bg-gray-300 dark:bg-gray-700 dark:text-white rounded"
                onClick={() => setShowAddModal(false)}>
                Cancelar
              </button>

              <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                onClick={createUser}>
                Crear
              </button>
            </div>
          </div>
        </div>
      )}
      {/* MODAL AÑADIR CATEGORÍA */}
        {showAddCatModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg w-96">

            <h2 className="text-xl font-bold mb-4 dark:text-white">Añadir Categoría</h2>

            <input
                className="p-2 w-full border rounded mb-3 dark:bg-gray-700 dark:text-white"
                placeholder="ID Categoría"
                value={newCat.id_categoria}
                onChange={(e) => setNewCat({ ...newCat, id_categoria: e.target.value })}
            />

            <input
                className="p-2 w-full border rounded mb-3 dark:bg-gray-700 dark:text-white"
                placeholder="Nombre"
                value={newCat.nombre}
                onChange={(e) => setNewCat({ ...newCat, nombre: e.target.value })}
            />

            <div className="flex justify-end gap-3">
                <button className="px-4 py-2 bg-gray-300 dark:bg-gray-700 dark:text-white rounded" onClick={() => setShowAddCatModal(false)}>Cancelar</button>
                <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={createCategory}>Crear</button>
            </div>

            </div>
        </div>
        )}
    {/* MODAL EDITAR CATEGORÍA */}
    {showEditCatModal && editingCat && (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg w-96">

        <h2 className="text-xl font-bold mb-4 dark:text-white">Editar Categoría</h2>

        <input
            className="p-2 w-full border rounded mb-3 dark:bg-gray-700 dark:text-white"
            value={editingCat.nombre}
            onChange={(e) => setEditingCat({ ...editingCat, nombre: e.target.value })}
        />

        <div className="flex justify-end gap-3">
            <button className="px-4 py-2 bg-gray-300 dark:bg-gray-700 dark:text-white rounded" onClick={() => setShowEditCatModal(false)}>Cancelar</button>
            <button className="px-4 py-2 bg-blue-600 text-white rounded" onClick={editCategory}>Guardar</button>
        </div>

        </div>
    </div>
    )}



      {/* INTERFAZ PRINCIPAL */}
      <div className="min-h-screen flex bg-gray-100 dark:bg-gray-900">

        {/* Sidebar */}
        <aside className="w-64 bg-white dark:bg-gray-800 shadow-md p-6">
          <h2 className="text-xl font-bold mb-4 dark:text-white">Panel de Administración</h2>

          <nav className="space-y-2">
            <a href="#overview" className="block p-2 rounded-md bg-blue-100 text-blue-700">Vista General</a>
            <a href="#activity" className="block p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 dark:text-white">Actividad Reciente</a>
            <a href="#users" className="block p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 dark:text-white">Usuarios</a>
            <a href="#categories" className="block p-2 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 dark:text-white">Categorías</a>
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-10">

          {/* ---------------- VISTA GENERAL ---------------- */}
          <section id="overview">
            <h1 className="text-3xl font-bold dark:text-white">Vista General</h1>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
              <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
                <p className="text-gray-500 dark:text-gray-300">Total Usuarios</p>
                <p className="text-3xl font-bold dark:text-white">{users.length}</p>
              </div>

              <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
                <p className="text-gray-500 dark:text-gray-300">Categorías</p>
                <p className="text-3xl font-bold dark:text-white">{categorias.length}</p>
              </div>

              <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
                <p className="text-gray-500 dark:text-gray-300">Pantallas Activas</p>
                <p className="text-3xl font-bold dark:text-white">10</p>
              </div>
            </div>
          </section>

          {/* ---------------- ACTIVIDAD RECIENTE ---------------- */}
          <section className="mt-14" id="activity">
            <h2 className="text-xl font-semibold dark:text-white mb-4">Actividad Reciente</h2>

            <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-gray-200 dark:bg-gray-700 dark:text-white">
                  <tr>
                    <th className="p-3">Usuario</th>
                    <th className="p-3">Acción</th>
                    <th className="p-3">Fecha y Hora</th>
                  </tr>
                </thead>

                <tbody>
                  {recentActivity.map((item, index) => (
                    <tr key={index} className="border-t dark:border-gray-700">
                      <td className="p-3 dark:text-white">{item.user}</td>
                      <td className="p-3 dark:text-white">{item.action}</td>
                      <td className="p-3 dark:text-white">{item.timestamp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* ---------------- TABLA DE USUARIOS ---------------- */}
          <section className="mt-14" id="users">
            <h2 className="text-xl font-semibold dark:text-white mb-4">Usuarios</h2>

            <button
              className="mb-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              onClick={() => setShowAddModal(true)}
            >
              Añadir Usuario
            </button>

            <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-gray-200 dark:bg-gray-700 dark:text-white">
                  <tr>
                    <th className="p-3">Nombre</th>
                    <th className="p-3">Correo</th>
                    <th className="p-3">Rol</th>
                    <th className="p-3">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user, index) => (
                    <tr key={index} className="border-t dark:border-gray-700">
                      <td className="p-3 dark:text-white">{user.nombre}</td>
                      <td className="p-3 dark:text-white">{user.email}</td>
                      <td className="p-3 dark:text-white capitalize">{user.rol}</td>

                      <td className="p-3 flex gap-3">
                        <button
                          className="text-red-600 hover:underline"
                          onClick={() => deleteUser(user.email)}
                        >
                          Eliminar
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>
          </section>

          {/* ---------------- TABLA DE CATEGORÍAS ---------------- */}
          <section className="mt-14" id="categories">
            <h2 className="text-xl font-semibold dark:text-white mb-4">Categorías</h2>
            <button
                className="mb-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                onClick={() => setShowAddCatModal(true)}
                >
                Añadir Categoría
            </button>
            <div className="bg-white dark:bg-gray-800 shadow rounded-lg overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-gray-200 dark:bg-gray-700 dark:text-white">
                  <tr>
                    <th className="p-3">ID</th>
                    <th className="p-3">Nombre</th>
                    <th className="p-3">Acciones</th>
                  </tr>
                </thead>

                <tbody>
                    {categorias.map((cat, index) => (
                        <tr key={index} className="border-t dark:border-gray-700">
                        <td className="p-3 dark:text-white">{cat.id_categoria}</td>
                        <td className="p-3 dark:text-white">{cat.nombre}</td>

                        <td className="p-3 flex gap-3">
                            <button
                            className="text-blue-600 hover:underline"
                            onClick={() => {
                                setEditingCat(cat);
                                setShowEditCatModal(true);
                            }}
                            >
                            Editar
                            </button>

                            <button
                            className="text-red-600 hover:underline"
                            onClick={() => deleteCategory(cat.id_categoria)}
                            >
                            Eliminar
                            </button>
                        </td>
                        </tr>
                    ))}
                </tbody>

              </table>
            </div>
          </section>

        </main>
      </div>
    </>
  );
}
