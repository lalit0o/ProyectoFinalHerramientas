"use client"

import { useEffect, useState } from "react"
import { API_URL } from "@/app/api" // Ajusta la ruta según tu estructura de carpetas
import Link from "next/link"
import { useParams } from "next/navigation"

// 1. Estructura exacta de la Cita basada en tu JSON real
type Cita = {
    id: number;
    fechaHora: string;
    motivo: string;
    notas: string;
    estado: string;
    idPaciente: number;
    idDoctor: number;
    nombrePaciente: string | null;
    nombreDoctor: string | null;
}

// Wrapper exacto de tu backend de ASP.NET
type RespuestaAPI<T> = {
    exitoso: boolean;
    mensaje: string;
    datos: T;
    errores: string[];
}

export default function VisualizarCitaPage() {
    const params = useParams();
    const id = params?.id;

    // Estados de control de la UI
    const [loading, setLoading] = useState<boolean>(true);
    const [errorMensaje, setErrorMensaje] = useState<string>("");
    const [cita, setCita] = useState<Cita | null>(null);

    // Cargar los datos de la Cita por su ID (api/cita/{id})
    useEffect(() => {
        async function CargarCita() {
            if (!id) return;
            try {
                setLoading(true);
                const resultados = await fetch(`${API_URL}/cita/${id}`);
                const datos: RespuestaAPI<Cita> = await resultados.json();
                
                
                if (datos.exitoso && datos.datos) {
                    setCita(datos.datos);
                    const res = await fetch(`${API_URL}/paciente/${datos.datos.idPaciente}`);
                    const nombre = res.json();
                } else {
                    setErrorMensaje(datos.mensaje || "No se encontró la cita especificada.");
                }
            } catch (error) {
                console.error("Error al cargar la cita:", error);
                setErrorMensaje("Error al conectar con el servidor.");
            } finally {
                setLoading(false);
            }
        }
        CargarCita();
    }, [id]);

    // Estilos dinámicos para el badge del estado actual
    const obtenerEstiloEstado = (estado: string) => {
        switch (estado?.toLowerCase()) {
            case "programada":
                return "bg-blue-50 text-blue-700 border-blue-200 ring-blue-600/20";
            case "confirmada":
            case "completada":
                return "bg-green-50 text-green-700 border-green-200 ring-green-600/20";
            case "pendiente":
                return "bg-amber-50 text-amber-800 border-amber-200 ring-amber-600/20";
            case "cancelada":
                return "bg-red-50 text-red-700 border-red-200 ring-red-600/20";
            default:
                return "bg-gray-50 text-gray-700 border-gray-200 ring-gray-600/20";
        }
    };

    return (
        <div className="p-6 max-w-xl mx-auto">
            {loading ? (
                <div className="flex items-center justify-center h-32">
                    <h1 className="text-xl font-semibold text-gray-600 animate-pulse">
                        Cargando información de la cita...
                    </h1>
                </div>
            ) : errorMensaje ? (
                <div className="text-center">
                    <h2 className="text-red-600 font-bold text-xl mb-4">Error</h2>
                    <p className="text-gray-600 mb-6">{errorMensaje}</p>
                    <Link href="/citas" className="bg-gray-800 text-white px-4 py-2 rounded-md shadow hover:bg-gray-700">
                        Volver a la agenda
                    </Link>
                </div>
            ) : (
                <>
                    {/* Encabezado */}
                    <div className="mb-6 flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-gray-800">Detalles de la Cita</h1>
                        <Link href="/citas" className="text-sm font-semibold text-blue-600 hover:text-blue-800 transition-colors">
                            ← Volver a la agenda
                        </Link>
                    </div>

                    {/* Tarjeta de Información */}
                    <div className="bg-white rounded-lg border border-gray-200 shadow-md overflow-hidden">
                        {/* Banner superior */}
                        <div className="bg-gray-50 px-6 py-4 border-b border-gray-100 flex justify-between items-center">
                            <span className="text-xs font-bold uppercase tracking-wider text-gray-400 font-mono">
                                Resumen del Turno Médico
                            </span>
                            <span className="bg-blue-50 text-blue-700 text-xs font-mono font-bold px-2.5 py-1 rounded-md border border-blue-100">
                                CITA ID: {cita?.id}
                            </span>
                        </div>

                        {/* Cuerpo de los Datos */}
                        <div className="p-6 space-y-5">
                            {/* Fecha y Hora */}
                            <div>
                                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Fecha y Hora Programada</h3>
                                <p className="text-base font-semibold text-gray-900 mt-0.5 font-mono">
                                    {cita?.fechaHora ? new Date(cita.fechaHora).toLocaleString('es-MX', {
                                        dateStyle: 'long',
                                        timeStyle: 'short'
                                    }) : 'Sin fecha asignada'}
                                </p>
                            </div>

                            <hr className="border-gray-100" />

                            {/* Paciente */}
                            <div>
                                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Paciente</h3>
                                <p className="text-base font-medium text-gray-800 mt-0.5">
                                    {cita?.nombrePaciente ? cita.nombrePaciente : `Paciente registrado (ID: #${cita?.idPaciente})`}
                                </p>
                            </div>

                            <hr className="border-gray-100" />

                            {/* Médico Atendiendo */}
                            <div>
                                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Médico Asignado</h3>
                                <p className="text-base font-medium text-gray-800 mt-0.5">
                                    {cita?.nombreDoctor ? cita.nombreDoctor : `Médico especialista (ID: #${cita?.idDoctor})`}
                                </p>
                            </div>

                            <hr className="border-gray-100" />

                            {/* Estado Actual */}
                            <div>
                                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-1">Estado de la Cita</h3>
                                <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-bold border ${obtenerEstiloEstado(cita?.estado ?? "")}`}>
                                    {cita?.estado}
                                </span>
                            </div>

                            <hr className="border-gray-100" />

                            {/* Motivo */}
                            <div>
                                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Motivo de Consulta</h3>
                                <p className="text-sm text-gray-700 bg-gray-50 border border-gray-100 p-3 rounded-md mt-1 italic">
                                    "{cita?.motivo || 'Sin especificar'}"
                                </p>
                            </div>

                            <hr className="border-gray-100" />

                            {/* Notas Clínicas Adicionales */}
                            <div>
                                <h3 className="text-xs font-medium text-gray-400 uppercase tracking-wide">Notas / Observaciones</h3>
                                <p className="text-sm text-gray-600 bg-gray-50 border border-gray-100 p-3 rounded-md mt-1 whitespace-pre-line">
                                    {cita?.notas || 'No se han agregado notas adicionales para esta cita.'}
                                </p>
                            </div>
                        </div>

                        {/* Barra inferior para saltar a Editar rápido */}
                        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
                            <Link
                                href={`/citas/editar/${cita?.id}`}
                                className="bg-blue-600 text-white text-sm font-semibold py-2 px-4 rounded-md shadow hover:bg-blue-700 transition-colors"
                            >
                                Editar Cita
                            </Link>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}