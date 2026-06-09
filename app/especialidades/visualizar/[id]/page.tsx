"use client"

import { useEffect, useState } from "react"
import { API_URL } from "@/app/api"
import Link from "next/link"
import { useParams } from "next/navigation"

type Especialidad = {
    id: number;
    nombre: string;
    descripcion: string;
    activo: boolean;
    cantidadMedicos: number;
}

type RespuestaAPI<T> = {
    exitoso: boolean;
    mensaje: string;
    datos: T;
    errores: string[];
}

export default function VisualizarEspecialidadPage() {
    const params = useParams();
    const id = params?.id;

    const [loading, setLoading] = useState<boolean>(true);
    const [errorMensaje, setErrorMensaje] = useState<string>("");
    const [especialidad, setEspecialidad] = useState<Especialidad | null>(null);

    useEffect(() => {
        async function CargarEspecialidad() {
            if (!id) return;
            try {
                setLoading(true);
                const res = await fetch(`${API_URL}/especialidades/${id}`);
                const json: RespuestaAPI<Especialidad> = await res.json();
                
                if (json.exitoso && json.datos) {
                    setEspecialidad(json.datos);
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

    return (
        <div className="p-6 max-w-xl mx-auto">
            {loading ? (
                <div className="text-center h-32 flex items-center justify-center font-semibold text-gray-500 animate-pulse">Cargando especialidad...</div>
            ) : errorMensaje ? (
                <div className="text-center">
                    <h2 className="text-red-600 font-bold text-xl mb-2">Error</h2>
                    <p className="text-gray-600 mb-4">{errorMensaje}</p>
                    <Link href="/especialidades" className="bg-gray-800 text-white px-4 py-2 rounded-md shadow">Volver</Link>
                </div>
            ) : (
                <>
                    <div className="mb-6 flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-gray-800">Detalles de Especialidad</h1>
                        <Link href="/especialidades" className="text-sm font-semibold text-blue-600">← Volver al catálogo</Link>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-200 shadow-md overflow-hidden">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono">Ficha Técnica de Especialidad</span>
                            <span className="bg-blue-50 text-blue-700 text-xs font-mono font-bold px-2.5 py-1 rounded-md border border-blue-100">ID: {especialidad?.id}</span>
                        </div>

                        <div className="p-6 space-y-5">
                            <div>
                                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Nombre de la Especialidad</h3>
                                <p className="text-lg font-semibold text-gray-900 mt-0.5">{especialidad?.nombre}</p>
                            </div>
                            <hr className="border-gray-100" />
                            <div>
                                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Descripción</h3>
                                <p className="text-sm text-gray-700 bg-gray-50 border border-gray-100 p-3 rounded-md mt-1 italic">
                                    "{especialidad?.descripcion || 'Sin descripción disponible.'}"
                                </p>
                            </div>
                            <hr className="border-gray-100" />
                            <div>
                                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Médicos Vinculados</h3>
                                <p className="text-base font-semibold text-gray-800 font-mono mt-0.5">{especialidad?.cantidadMedicos} médicos registrados</p>
                            </div>
                            <hr className="border-gray-100" />
                            <div>
                                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Estatus en el Sistema</h3>
                                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${especialidad?.activo ? 'bg-green-50 text-green-700 ring-green-600/20' : 'bg-red-50 text-red-700 ring-red-600/20'}`}>
                                    <span className={`h-1.5 w-1.5 rounded-full ${especialidad?.activo ? 'bg-green-600' : 'bg-red-600'}`} />
                                    {especialidad?.activo ? "Área Activa / Operando" : "Inactiva"}
                                </span>
                            </div>
                        </div>

                        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end">
                            <Link href={`/especialidades/editar/${especialidad?.id}`} className="bg-blue-600 text-white text-sm font-semibold py-2 px-4 rounded-md shadow hover:bg-blue-700">
                                Editar Información
                            </Link>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}