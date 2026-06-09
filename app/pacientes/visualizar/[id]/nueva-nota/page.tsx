"use client"

import { useEffect, useState } from "react"
import { API_URL } from "../../../../api"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"

type Paciente = {
    id: number;
    nombre: string;
    apellido: string;
}

type RespuestaAPI<T> = {
    exitoso: boolean;
    mensaje: string;
    datos: T;
    errores: string[];
}

export default function NuevaNotaMedicaPage() {
    const params = useParams();
    const router = useRouter();
    const id = params?.id; 

    
    const [diagnostico, setDiagnostico] = useState<string>("");
    const [tratamiento, setTratamiento] = useState<string>("");
    const [observaciones, setObservaciones] = useState<string>("");
    
  
    const [paciente, setPaciente] = useState<Paciente | null>(null);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        if (!id) return;
        
        async function ObtenerNombrePaciente() {
            try {
                const res = await fetch(`${API_URL}/paciente/${id}`);
                const json: RespuestaAPI<Paciente> = await res.json();
                if (json.exitoso) {
                    setPaciente(json.datos);
                }
            } catch (error) {
                console.error("Error al obtener info del paciente:", error);
            } finally {
                setLoading(false);
            }
        }
        ObtenerNombrePaciente();
    }, [id]);

    const handleGuardarNota = async (e: React.FormEvent) => {
        e.preventDefault();

      
        const nuevaNota = {
            pacienteId: Number(id),
            fecha: new Date().toISOString(), 
            diagnostico,
            tratamiento,
            observaciones
        };

        try {
            const respuesta = await fetch(`${API_URL}/historiasclinicas`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(nuevaNota)
            });

            const jsonResultado: RespuestaAPI<any> = await respuesta.json();

            if (respuesta.ok && jsonResultado.exitoso) {
                alert("Nota médica agregada con éxito al expediente");
               
                router.push(`/pacientes/visualizar/${id}`);
            } else {
                alert(jsonResultado.mensaje || "Hubo un error al guardar la nota médica.");
            }
        } catch (error) {
            console.error("Error de red:", error);
            alert("Error de red al intentar conectar con el servidor.");
        }
    };

    return (
        <div className="p-6 max-w-xl mx-auto">
            {loading ? (
                <div className="flex items-center justify-center h-32">
                    <h1 className="text-xl font-semibold text-gray-600 animate-pulse">
                        Cargando información del expediente...
                    </h1>
                </div>
            ) : (
                <>
                    <h1 className="flex justify-center text-2xl font-bold text-gray-800 mb-2">
                        Nueva Nota Médica
                    </h1>
                    <p className="text-center text-sm text-gray-500 mb-6">
                        Paciente: <span className="font-semibold text-gray-700">{paciente ? `${paciente.nombre} ${paciente.apellido}` : `ID #${id}`}</span>
                    </p>

                    <form onSubmit={handleGuardarNota} className="space-y-5 bg-white p-6 rounded-lg border border-gray-200 shadow-md">
                        
                        <div>
                            <label htmlFor="diagnostico" className="block text-sm font-medium text-gray-700 mb-1">
                                Diagnóstico Clínico
                            </label>
                            <textarea 
                                id="diagnostico"
                                value={diagnostico}
                                onChange={(e) => setDiagnostico(e.target.value)}
                                required
                                rows={3}
                                placeholder="Escribe el diagnóstico del paciente..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                            />
                        </div>

                        <div>
                            <label htmlFor="tratamiento" className="block text-sm font-medium text-gray-700 mb-1">
                                Tratamiento / Receta
                            </label>
                            <textarea 
                                id="tratamiento"
                                value={tratamiento}
                                onChange={(e) => setTratamiento(e.target.value)}
                                required
                                rows={3}
                                placeholder="Medicamentos, dosis, indicaciones..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                            />
                        </div>

                        <div>
                            <label htmlFor="observaciones" className="block text-sm font-medium text-gray-700 mb-1">
                                Observaciones Adicionales
                            </label>
                            <textarea 
                                id="observaciones"
                                value={observaciones}
                                onChange={(e) => setObservaciones(e.target.value)}
                                rows={2}
                                placeholder="Notas internas o comentarios adicionales (opcional)..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-900 outline-none focus:ring-2 focus:ring-blue-500 resize-none text-sm"
                            />
                        </div>

                        <div className="pt-2 flex justify-between items-center gap-3">
                            <Link href={`/pacientes/visualizar/${id}`} className="text-sm text-gray-500 hover:text-gray-800 transition-colors">
                                Cancelar
                            </Link>
                            <button 
                                type="submit"
                                className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-md shadow-md hover:bg-blue-700 transition-colors cursor-pointer text-sm"
                            >
                                Registrar Consulta
                            </button>
                        </div>
                    </form>
                </>
            )}
        </div>
    )
}