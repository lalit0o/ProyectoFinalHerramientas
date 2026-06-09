"use client"

import { useEffect, useState } from "react"
import { API_URL } from "@/app/api" 
import Link from "next/link"
import { useParams } from "next/navigation"


type Doctor = {
    id: number;
    nombre: string;
    apellido: string;
    cedulaProfesional: string;
    especialidadId: number;
    nombreEspecialidad: string;
    activo: boolean;
}

type RespuestaAPI<T> = {
    exitoso: boolean;
    mensaje: string;
    datos: T;
    errores: string[];
}

export default function VisualizarDoctorPage() {
    const params = useParams();
    const id = params?.id;

    const [loading, setLoading] = useState<boolean>(true);
    const [errorMensaje, setErrorMensaje] = useState<string>("");
    const [doctor, setDoctor] = useState<Doctor | null>(null);

    useEffect(() => {
        async function CargarDoctor() {
            if (!id) return;
            try {
                setLoading(true);
                const resultados = await fetch(`${API_URL}/doctor/${id}`);
                const datos: RespuestaAPI<Doctor> = await resultados.json();
                
                if (datos.exitoso && datos.datos) {
                    setDoctor(datos.datos);
                } else {
                    setErrorMensaje(datos.mensaje || "No se encontró el doctor.");
                }
            } catch (error) {
                console.error("Error al cargar doctor:", error);
                setErrorMensaje("Error al conectar con el servidor.");
            } finally {
                setLoading(false);
            }
        }
        CargarDoctor();
    }, [id]);

    return (
        <div className="p-6 max-w-xl mx-auto">
            {loading ? (
                <div className="flex items-center justify-center h-32">
                    <h1 className="text-xl font-semibold text-gray-600 animate-pulse">
                        Cargando datos del médico...
                    </h1>
                </div>
            ) : errorMensaje ? (
                <div className="text-center">
                    <h2 className="text-red-600 font-bold text-xl mb-4">Error</h2>
                    <p className="text-gray-600 mb-6">{errorMensaje}</p>
                    <Link href="/doctores" className="bg-gray-800 text-white px-4 py-2 rounded-md shadow hover:bg-gray-700">
                        Volver a la lista
                    </Link>
                </div>
            ) : (
                <>
                    <div className="mb-6 flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-gray-800">Detalles del Médico</h1>
                        <Link href="/doctores" className="text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors">
                            ← Volver a la lista
                        </Link>
                    </div>

                    <div className="bg-white rounded-lg border border-gray-200 shadow-md overflow-hidden">
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono">
                                Ficha de Identificación Médica
                            </span>
                            <span className="bg-blue-50 text-blue-700 text-xs font-mono font-bold px-2.5 py-1 rounded-md border border-blue-100">
                                ID: {doctor?.id}
                            </span>
                        </div>

                        <div className="p-6 space-y-5">
                            <div>
                                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Nombre Completo</h3>
                                <p className="text-lg font-semibold text-gray-900 mt-0.5">
                                    Dr. {doctor?.nombre} {doctor?.apellido}
                                </p>
                            </div>

                            <hr className="border-gray-100" />

                            <div>
                                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Cédula Profesional</h3>
                                <p className="text-base font-medium text-gray-800 mt-0.5 font-mono">
                                    {doctor?.cedulaProfesional}
                                </p>
                            </div>

                            <hr className="border-gray-100" />

                            <div>
                                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Especialidad Asignada</h3>
                                <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-medium ${
                                    doctor?.nombreEspecialidad === "Sin asignar" 
                                        ? "bg-amber-50 text-amber-800 border border-amber-200" 
                                        : "bg-blue-50 text-blue-700 border border-blue-200"
                                }`}>
                                    {doctor?.nombreEspecialidad}
                                </span>
                            </div>

                            <hr className="border-gray-100" />

                            <div>
                                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Estatus Laboral</h3>
                                {doctor?.activo ? (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                                        <span className="h-1.5 w-1.5 rounded-full bg-green-600" />
                                        Personal Activo
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/20">
                                        <span className="h-1.5 w-1.5 rounded-full bg-red-600" />
                                        Inactivo / Baja temporal
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
                            <Link
                                href={`/doctores/editar/${doctor?.id}`}
                                className="bg-blue-600 text-white text-sm font-semibold py-2 px-4 rounded-md shadow hover:bg-blue-700 transition-colors"
                            >
                                Editar Información
                            </Link>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}