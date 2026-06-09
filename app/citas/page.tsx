"use client"

import { useEffect, useState } from "react"
import { API_URL } from "../api" 
import Link from "next/link"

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


type RespuestaAPI<T> = {
    exitoso: boolean;
    mensaje: string;
    datos: T;
    errores: string[];
}

export default function CitasPage() {
    const [data, setData] = useState<RespuestaAPI<Cita[]> | null>(null);

    useEffect(() => {
        async function CargarCitas() {
            try {
                const resultados = await fetch(`${API_URL}/cita`);
                const datos: RespuestaAPI<Cita[]> = await resultados.json();
                setData(datos);
                console.log("Datos de la API:", datos);
            } catch (error) {
                console.error("Error al cargar citas:", error);
            }
        }
        CargarCitas();
    }, []);

    const handleEliminar = async (id: number) => {
        const confirmar = confirm(`¿Estás seguro de que deseas cancelar/eliminar la cita con ID: ${id}?`);
        if (confirmar && data) {
            try {
                const resultado = await fetch(`${API_URL}/cita/${id}`, {
                    method: "DELETE"
                });

                const jsonResultado: RespuestaAPI<any> = await resultado.json();

                if (resultado.ok && jsonResultado.exitoso) {
                    const citasFiltradas = data.datos.filter(c => c.id !== id);
                    setData({ ...data, datos: citasFiltradas });
                    alert("Cita eliminada con éxito");
                } else {
                    alert(jsonResultado.mensaje || "Hubo un problema al eliminar la cita.");
                }
            } catch (error) {
                console.error("Error al eliminar cita:", error);
                alert("Error de red al intentar eliminar");
            }
        }
    };

    const obtenerEstiloEstado = (estado: string) => {
        switch (estado?.toLowerCase()) {
            case "programada":
                return "bg-blue-50 text-blue-700 border-blue-200";
            case "confirmada":
            case "completada":
                return "bg-green-50 text-green-700 border-green-200";
            case "pendiente":
                return "bg-amber-50 text-amber-800 border-amber-200";
            case "cancelada":
                return "bg-red-50 text-red-700 border-red-200";
            default:
                return "bg-gray-50 text-gray-700 border-gray-200";
        }
    };

    return (
        <div className="p-6 max-w-6xl mx-auto">
            {!data ? (
                <div className="flex items-center justify-center h-32">
                    <h1 className="text-xl font-semibold text-gray-600 animate-pulse">
                        Cargando agenda de citas...
                    </h1>
                </div>
            ) : (
                <>
                    <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <h1 className="text-2xl font-bold text-gray-800">
                            Control de Citas Médicas
                        </h1>
                        <Link 
                            href="/citas/nueva" 
                            className="inline-flex justify-center bg-blue-600 text-white font-semibold py-2 px-4 rounded-md shadow hover:bg-blue-700 transition-colors text-sm"
                        >
                            + Agendar Nueva Cita
                        </Link>
                    </div>

                    <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-md">
                        <table className="w-full border-collapse bg-white text-left text-sm text-gray-500">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-4 font-medium text-gray-900">ID</th>
                                    <th className="px-6 py-4 font-medium text-gray-900">Paciente</th>
                                    <th className="px-6 py-4 font-medium text-gray-900">Médico Atendiendo</th>
                                    <th className="px-6 py-4 font-medium text-gray-900">Fecha y Hora</th>
                                    <th className="px-6 py-4 font-medium text-gray-900">Motivo</th>
                                    <th className="px-6 py-4 font-medium text-gray-900">Estado</th>
                                    <th className="px-6 py-4 font-medium text-gray-900 text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 border-t border-gray-100">
                                {data.datos.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-10 text-center text-gray-400 font-medium">
                                            No hay citas registradas en la agenda actualmente.
                                        </td>
                                    </tr>
                                ) : (
                                    data.datos.map((cita) => (
                                        <tr
                                            key={cita.id}
                                            className="hover:bg-gray-50 odd:bg-white even:bg-gray-50/50 transition-colors"
                                        >
                                            <td className="px-6 py-4 font-mono text-gray-700">{cita.id}</td>
                                            
                                            <td className="px-6 py-4 font-medium text-gray-900">
                                                {cita.nombrePaciente ? cita.nombrePaciente : `Paciente #${cita.idPaciente}`}
                                            </td>
                                            
                                            <td className="px-6 py-4 text-gray-700">
                                                {cita.nombreDoctor ? cita.nombreDoctor : `Médico / Dr. #${cita.idDoctor}`}
                                            </td>
                                            
                                            <td className="px-6 py-4 text-gray-600 font-mono">
                                                {cita.fechaHora ? new Date(cita.fechaHora).toLocaleString('es-MX', {
                                                    dateStyle: 'short',
                                                    timeStyle: 'short'
                                                }) : 'Sin fecha'}
                                            </td>
                                            
                                            <td className="px-6 py-4 text-gray-600 max-w-xs truncate" title={cita.motivo}>
                                                {cita.motivo}
                                            </td>
                                            
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold border ${obtenerEstiloEstado(cita.estado)}`}>
                                                    {cita.estado}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4">
                                                <div className="flex items-center justify-center gap-3">
                                                    <Link
                                                        href={`/citas/visualizar/${cita.id}`}
                                                        className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
                                                        title="Ver detalles completos"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                                                        </svg>
                                                    </Link>

                                                    <Link
                                                        href={`/citas/editar/${cita.id}`}
                                                        className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
                                                        title="Editar Cita"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L6.832 19.82a4.5 4.5 0 0 1-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 0 1 1.13-1.897L16.863 4.487Zm0 0L19.5 7.125" />
                                                        </svg>
                                                    </Link>

                                                    <button
                                                        onClick={() => handleEliminar(cita.id)}
                                                        className="p-1.5 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
                                                        title="Eliminar cita"
                                                    >
                                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-5 h-5">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </div>
    );
}