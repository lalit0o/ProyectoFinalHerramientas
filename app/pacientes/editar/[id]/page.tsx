"use client"

import { useEffect, useState } from "react"
import { API_URL } from "@/app/api"
import type { ResultadoAccion } from "@/app/resultado/paciente"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"

type Paciente = {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
    direccion: string;
}

type RespuestaUnicoPaciente = ResultadoAccion<Paciente>;

export default function EditarPacientePage() {
    const params = useParams();
    const router = useRouter();
    const id = params?.id;

    const [loading, setLoading] = useState<boolean>(true);
    const [errorMensaje, setErrorMensaje] = useState<string>("");
    
    const [nombre, setNombre] = useState<string>("");
    const [apellido, setApellido] = useState<string>("");
    const [email, setEmail] = useState<string>("");
    const [direccion, setDireccion] = useState<string>("");

    useEffect(() => {
        async function CargarPaciente() {
            if (!id) return;
            try {
                setLoading(true);
                const resultados = await fetch(`${API_URL}/paciente/${id}`);
                const datos: RespuestaUnicoPaciente = await resultados.json();
                
                if (datos.exitoso && datos.datos) {
                    setNombre(datos.datos.nombre);
                    setApellido(datos.datos.apellido);
                    setEmail(datos.datos.email);
                    setDireccion(datos.datos.direccion);
                } else {
                    setErrorMensaje(datos.mensaje || "No se encontró el paciente.");
                }
            } catch (error) {
                console.error("Error al cargar paciente:", error);
                setErrorMensaje("Error al conectar con el servidor.");
            } finally {
                setLoading(false);
            }
        }
        CargarPaciente();
    }, [id]);

    const handleGuardarCambios = async (e: React.FormEvent) => {
        e.preventDefault(); 

        const datosActualizados = {
            id: Number(id),
            nombre,
            apellido,
            email,
            direccion
        };

        try {
            const respuesta = await fetch(`${API_URL}/paciente`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(datosActualizados)
            });

            if (respuesta.ok) {
                alert("Paciente actualizado con éxito");
                router.push("/pacientes"); 
            } else {
                alert("Hubo un problema al guardar los cambios en el servidor");
            }
        } catch (error) {
            console.error("Error al actualizar:", error);
            alert("Error de red al intentar actualizar");
        }
    };

    return (
        <div className="p-6 max-w-xl mx-auto">
            {loading ? (
                <div className="flex items-center justify-center h-32">
                    <h1 className="text-xl font-semibold text-gray-600 animate-pulse">
                        Cargando datos del paciente...
                    </h1>
                </div>
            ) : errorMensaje ? (
                <div className="text-center">
                    <h2 className="text-red-600 font-bold text-xl mb-4">Error</h2>
                    <p className="text-gray-600 mb-6">{errorMensaje}</p>
                    <Link href="/pacientes" className="bg-gray-800 text-white px-4 py-2 rounded-md shadow hover:bg-gray-700">
                        Volver a la lista
                    </Link>
                </div>
            ) : (
                <>
                    <div className="mb-6 flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-gray-800">Editar Paciente</h1>
                        <Link href="/pacientes" className="text-sm text-gray-500 hover:text-gray-800 transition-colors">
                            ← Cancelar
                        </Link>
                    </div>

                    <form onSubmit={handleGuardarCambios} className="space-y-5 bg-white p-6 rounded-lg border border-gray-200 shadow-md">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">ID Paciente</label>
                            <input 
                                type="text" 
                                value={id} 
                                disabled 
                                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-md text-gray-400 cursor-not-allowed font-mono"
                            />
                        </div>

                        <div>
                            <label htmlFor="nombre" className="block text-sm font-medium text-gray-700 mb-1">Nombre</label>
                            <input 
                                type="text" 
                                id="nombre"
                                value={nombre}
                                onChange={(e) => setNombre(e.target.value)}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 outline-none transition-all"
                            />
                        </div>

                        <div>
                            <label htmlFor="apellido" className="block text-sm font-medium text-gray-700 mb-1">Apellido</label>
                            <input 
                                type="text" 
                                id="apellido"
                                value={apellido}
                                onChange={(e) => setApellido(e.target.value)}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 outline-none transition-all"
                            />
                        </div>

                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <input 
                                type="email" 
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 outline-none transition-all"
                            />
                        </div>

                        <div>
                            <label htmlFor="direccion" className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
                            <input 
                                type="text" 
                                id="direccion"
                                value={direccion}
                                onChange={(e) => setDireccion(e.target.value)}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 outline-none transition-all"
                            />
                        </div>

                        <div className="pt-2">
                            <button 
                                type="submit"
                                className="w-full bg-blue-600 text-white font-semibold py-2.5 px-4 rounded-md shadow-md hover:bg-blue-700 active:bg-blue-800 transition-colors cursor-pointer"
                            >
                                Guardar Cambios
                            </button>
                        </div>
                    </form>
                </>
            )}
        </div>
    );
}