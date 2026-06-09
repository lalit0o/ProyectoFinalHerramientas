"use client"

import { useEffect, useState } from "react"
import { API_URL } from "../../../api"
import Link from "next/link"
import { useParams } from "next/navigation"


type Paciente = {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
    direccion: string;
}

type NotaHistoria = {
    id: number;
    pacienteId: number;
    fecha: string;
    diagnostico: string;
    tratamiento: string;
    observaciones: string;
}

type Evolucion = {
    id: number;
    historiaClinicaId: number;
    fecha: string;
    subjetivo: string;
    objetivo: string;
    analisis: string;
    plan: string;
}

type RespuestaAPI<T> = {
    exitoso: boolean;
    mensaje: string;
    datos: T;
    errores: string[];
}

export default function VisualizarExpedienteCompletoPage() {
    const params = useParams();
    const id = params?.id; 

    
    const [loadingPaciente, setLoadingPaciente] = useState<boolean>(true);
    const [loadingHistoria, setLoadingHistoria] = useState<boolean>(true);
    const [errorPaciente, setErrorPaciente] = useState<string>("");

  
    const [paciente, setPaciente] = useState<Paciente | null>(null);
    const [historial, setHistorial] = useState<NotaHistoria[]>([]);
    
    
    const [notaSeleccionadaId, setNotaSeleccionadaId] = useState<number | null>(null);
    const [evoluciones, setEvoluciones] = useState<Evolucion[]>([]);
    const [loadingEvoluciones, setLoadingEvoluciones] = useState<boolean>(false);

    useEffect(() => {
        if (!id) return;

       
        async function CargarPaciente() {
            try {
                setLoadingPaciente(true);
                const res = await fetch(`${API_URL}/paciente/${id}`);
                const json: RespuestaAPI<Paciente> = await res.json();
                if (json.exitoso && json.datos) setPaciente(json.datos);
                else setErrorPaciente(json.mensaje || "No se pudo encontrar al paciente.");
            } catch (error) {
                setErrorPaciente("Error de red al conectar con el servidor.");
            } finally {
                setLoadingPaciente(false);
            }
        }

      
        async function CargarHistoriaClinica() {
            try {
                setLoadingHistoria(true);
                const res = await fetch(`${API_URL}/historiasclinicas/paciente/${id}`);
                if (!res.ok) { setHistorial([]); return; }
                const json: RespuestaAPI<NotaHistoria[]> = await res.json();
                setHistorial(json.exitoso && Array.isArray(json.datos) ? json.datos : []);
            } catch (error) {
                setHistorial([]);
            } finally {
                setLoadingHistoria(false);
            }
        }

        CargarPaciente();
        CargarHistoriaClinica();
    }, [id]);

    
    const handleVerEvoluciones = async (historiaId: number) => {
        if (notaSeleccionadaId === historiaId) {
          
            setNotaSeleccionadaId(null);
            setEvoluciones([]);
            return;
        }

        try {
            setNotaSeleccionadaId(historiaId);
            setLoadingEvoluciones(true);
            const res = await fetch(`${API_URL}/evoluciones/historia/${historiaId}`);
            
            if (res.ok) {
                const json: RespuestaAPI<Evolucion[]> = await res.json();
                setEvoluciones(json.exitoso && Array.isArray(json.datos) ? json.datos : []);
            } else {
                setEvoluciones([]);
            }
        } catch (error) {
            console.error("Error al cargar evoluciones:", error);
            setEvoluciones([]);
        } finally {
            setLoadingEvoluciones(false);
        }
    };

   
    const handleEliminarEvolucion = async (evolucionId: number) => {
        const confirmar = confirm(`¿Estás seguro de eliminar esta nota de evolución?`);
        if (!confirmar) return;

        try {
            const res = await fetch(`${API_URL}/evoluciones/${evolucionId}`, {
                method: "DELETE"
            });
            const json = await res.json();

            if (res.ok && json.exitoso) {
                alert("Evolución eliminada con éxito");
                setEvoluciones(prev => prev.filter(e => e.id !== evolucionId));
            } else {
                alert(json.mensaje || "No se pudo eliminar la evolución.");
            }
        } catch (error) {
            alert("Error de red al intentar eliminar.");
        }
    };

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-6">
            
        
            <div className="flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800">Expediente Clínico Integral</h1>
                <Link href="/pacientes" className="text-sm font-semibold text-blue-600 hover:underline">
                    ← Volver al listado de pacientes
                </Link>
            </div>

        
            {loadingPaciente ? (
                <div className="flex items-center justify-center h-24 bg-white rounded-lg border border-gray-200 shadow-md animate-pulse"/>
            ) : errorPaciente ? (
                <div className="text-center py-4 bg-red-50 text-red-600 rounded-lg">{errorPaciente}</div>
            ) : (
                <div className="bg-white rounded-lg border border-gray-200 shadow-md p-6 space-y-4">
                    <h2 className="text-lg font-bold text-gray-700 border-b pb-2">Información Personal</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div><span className="font-bold text-gray-400 font-mono">ID:</span> #{paciente?.id}</div>
                        <div><span className="font-bold text-gray-400">Nombre:</span> {paciente?.nombre} {paciente?.apellido}</div>
                        <div><span className="font-bold text-gray-400">Email:</span> {paciente?.email}</div>
                        <div><span className="font-bold text-gray-400">Dirección:</span> {paciente?.direccion || "Sin registrar"}</div>
                    </div>
                </div>
            )}

  
            <div className="bg-white rounded-lg border border-gray-200 shadow-md p-6">
                <div className="flex justify-between items-center border-b pb-3 mb-4">
                    <h2 className="text-lg font-bold text-gray-700">Notas Médicas de Historias Clínicas</h2>
                    {!loadingHistoria && historial.length > 0 && (
                        <Link href={`/pacientes/visualizar/${id}/nueva-nota`} className="bg-blue-600 text-white text-xs font-semibold px-3 py-1.5 rounded hover:bg-blue-700">
                            + Agregar Nueva Nota
                        </Link>
                    )}
                </div>

                {loadingHistoria ? (
                    <p className="text-center text-gray-400 animate-pulse py-4">Consultando servidor...</p>
                ) : historial.length === 0 ? (
                    <div className="text-center py-6 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                        <p className="text-sm text-gray-500 mb-3">Sin historial clínico activo</p>
                        <Link href={`/pacientes/visualizar/${id}/nueva-nota`} className="bg-blue-600 text-white text-xs font-semibold px-4 py-2 rounded shadow">
                            Aperturar Expediente
                        </Link>
                    </div>
                ) : (
                    <div className="overflow-x-auto rounded-lg border border-gray-200">
                        <table className="w-full border-collapse bg-white text-left text-sm text-gray-500">
                            <thead className="bg-gray-50 text-gray-900 font-semibold">
                                <tr>
                                    <th className="px-6 py-4">Fecha</th>
                                    <th className="px-6 py-4">Diagnóstico</th>
                                    <th className="px-6 py-4">Tratamiento</th>
                                    <th className="px-6 py-4 text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 border-t border-gray-100">
                                {historial.map((nota) => (
                                    <tr key={nota.id} className={`hover:bg-gray-50 transition-colors ${notaSeleccionadaId === nota.id ? 'bg-blue-50/40' : 'odd:bg-white even:bg-gray-50/50'}`}>
                                        <td className="px-6 py-4 font-mono text-xs">{nota.fecha ? new Date(nota.fecha).toLocaleDateString() : "S/F"}</td>
                                        <td className="px-6 py-4 font-medium text-gray-900">{nota.diagnostico}</td>
                                        <td className="px-6 py-4 text-gray-600">{nota.tratamiento}</td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center justify-center gap-3 text-xs font-semibold">
                                                <button 
                                                    onClick={() => handleVerEvoluciones(nota.id)}
                                                    className="text-blue-600 hover:underline cursor-pointer"
                                                >
                                                    {notaSeleccionadaId === nota.id ? "Ocultar Evoluciones" : "Ver Evoluciones"}
                                                </button>
                                                <Link href={`/pacientes/historia/editar/${nota.id}`} className="text-amber-600 hover:underline">
                                                    Editar Nota
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

     
            {notaSeleccionadaId && (
                <div className="bg-gray-50 rounded-lg border border-gray-200 p-6 animate-fadeIn">
                    <div className="flex justify-between items-center border-b border-gray-300 pb-3 mb-4">
                        <h3 className="text-base font-bold text-gray-800">
                            Notas de Evolución (Seguimiento de Nota #{notaSeleccionadaId})
                        </h3>
              
                        <Link 
                            href={`/pacientes/evolucion/crear?historiaId=${notaSeleccionadaId}&pacienteId=${id}`}
                            className="bg-green-600 text-white text-xs font-semibold px-3 py-1.5 rounded hover:bg-green-700 transition-colors"
                        >
                            + Agregar Evolución
                        </Link>
                    </div>

                    {loadingEvoluciones ? (
                        <p className="text-center text-sm text-gray-500 animate-pulse">Cargando evoluciones de la consulta...</p>
                    ) : evoluciones.length === 0 ? (
                        <p className="text-center text-sm text-gray-400 italic py-4">Esta nota médica no tiene evoluciones registradas aún.</p>
                    ) : (
                        <div className="overflow-x-auto rounded-lg border border-gray-200 shadow-sm bg-white">
                            <table className="w-full border-collapse text-left text-xs text-gray-600">
                                <thead className="bg-gray-100 text-gray-700 uppercase font-mono tracking-wider">
                                    <tr>
                                        <th className="px-4 py-3">Fecha</th>
                                        <th className="px-4 py-3">Subjetivo</th>
                                        <th className="px-4 py-3">Objetivo</th>
                                        <th className="px-4 py-3">Análisis</th>
                                        <th className="px-4 py-3">Plan</th>
                                        <th className="px-4 py-3 text-center">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {evoluciones.map((ev) => (
                                        <tr key={ev.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-4 py-3 font-mono text-gray-500 whitespace-nowrap">{ev.fecha ? new Date(ev.fecha).toLocaleDateString() : "S/F"}</td>
                                            <td className="px-4 py-3 max-w-xs truncate" title={ev.subjetivo}>{ev.subjetivo}</td>
                                            <td className="px-4 py-3 max-w-xs truncate" title={ev.objetivo}>{ev.objetivo}</td>
                                            <td className="px-4 py-3 max-w-xs truncate" title={ev.analisis}>{ev.analisis}</td>
                                            <td className="px-4 py-3 max-w-xs truncate" title={ev.plan}>{ev.plan}</td>
                                            <td className="px-4 py-3 text-center whitespace-nowrap">
                                                <div className="flex items-center justify-center gap-3">
                                                    <Link href={`/pacientes/evolucion/editar/${ev.id}?pacienteId=${id}`} className="text-amber-600 hover:underline font-semibold">
                                                        Editar
                                                    </Link>
                                                    <button 
                                                        onClick={() => handleEliminarEvolucion(ev.id)}
                                                        className="text-red-600 hover:underline font-semibold cursor-pointer"
                                                    >
                                                        Eliminar
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}