"use client"

import { useEffect, useState } from "react"
import { API_URL } from "@/app/api"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"

type Especialidad = {
    id: number;
    nombre: string;
    descripcion: string;
    activo: boolean;
}

type RespuestaAPI<T> = {
    exitoso: boolean;
    mensaje: string;
    datos: T;
    errores: string[];
}

export default function EditarEspecialidadPage() {
    const params = useParams();
    const router = useRouter();
    const id = params?.id;

    const [loading, setLoading] = useState<boolean>(true);
    const [errorMensaje, setErrorMensaje] = useState<string>("");

    // Campos del formulario
    const [nombre, setNombre] = useState<string>("");
    const [descripcion, setDescripcion] = useState<string>("");
    const [activo, setActivo] = useState<boolean>(true);

    useEffect(() => {
        async function CargarEspecialidad() {
            if (!id) return;
            try {
                setLoading(true);
                const res = await fetch(`${API_URL}/especialidades/${id}`);
                const json: RespuestaAPI<Especialidad> = await res.json();

                if (json.exitoso && json.datos) {
                    setNombre(json.datos.nombre);
                    setDescripcion(json.datos.descripcion);
                    setActivo(json.datos.activo);
                } else {
                    setErrorMensaje(json.mensaje || "No se encontró la especialidad.");
                }
            } catch (error) {
                console.error(error);
                setErrorMensaje("Error al conectar con el servidor.");
            } finally {
                setLoading(false);
            }
        }
        CargarEspecialidad();
    }, [id]);

    const handleGuardarCambios = async (e: React.FormEvent) => {
        e.preventDefault();

        const dataActualizada = {
            id: Number(id),
            nombre,
            descripcion,
            activo
        };

        try {
            const respuesta = await fetch(`${API_URL}/especialidades`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(dataActualizada)
            });

            const jsonResultado: RespuestaAPI<any> = await respuesta.json();

            if (respuesta.ok && jsonResultado.exitoso) {
                alert("Especialidad actualizada con éxito");
                router.push("/especialidades");
            } else {
                alert(jsonResultado.mensaje || "Hubo un problema al guardar los cambios.");
            }
        } catch (error) {
            console.error(error);
            alert("Error de red al intentar actualizar.");
        }
    };

    return (
        <div className="p-6 max-w-xl mx-auto">
            {loading ? (
                <p className="text-center text-gray-500 animate-pulse py-10">Cargando formulario...</p>
            ) : errorMensaje ? (
                <div className="text-center">
                    <h2 className="text-red-600 font-bold text-xl mb-4">Error</h2>
                    <p className="text-gray-600 mb-6">{errorMensaje}</p>
                    <Link href="/especialidades" className="bg-gray-800 text-white px-4 py-2 rounded-md">Volver</Link>
                </div>
            ) : (
                <>
                    <div className="mb-6 flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-gray-800">Editar Especialidad</h1>
                        <Link href="/especialidades" className="text-sm text-gray-500 hover:text-gray-800">← Cancelar</Link>
                    </div>

                    <form onSubmit={handleGuardarCambios} className="space-y-5 bg-white p-6 rounded-lg border border-gray-200 shadow-md">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">ID Especialidad</label>
                            <input type="text" value={id} disabled className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-400 font-mono cursor-not-allowed" />
                        </div>

                        <div>
                            <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-1">Nombre de la Especialidad</label>
                            <input type="text" id="nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} required className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 outline-none focus:ring-2 focus:ring-blue-500" />
                        </div>

                        <div>
                            <label htmlFor="descripcion" className="block text-sm font-medium text-gray-700 mb-1">Descripción / Detalles</label>
                            <textarea id="descripcion" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} required rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 resize-none" />
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                            <input type="checkbox" id="activo" checked={activo} onChange={(e) => setActivo(e.target.checked)} className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer" />
                            <label htmlFor="activo" className="text-sm font-medium text-gray-700 select-none cursor-pointer">Especialidad activa en el hospital</label>
                        </div>

                        <div className="pt-2">
                            <button type="submit" className="w-full bg-blue-600 text-white font-semibold py-2.5 px-4 rounded-md shadow-md hover:bg-blue-700 transition-colors cursor-pointer">
                                Guardar Cambios
                            </button>
                        </div>
                    </form>
                </>
            )}
        </div>
    );
}