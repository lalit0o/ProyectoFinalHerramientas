"use client"

import { useState } from "react"
import { API_URL } from "../../api" 
import { useRouter } from "next/navigation"
import Link from "next/link"

type RespuestaAPI<T> = {
    exitoso: boolean;
    mensaje: string;
    datos: T;
    errores: string[];
}

export default function NuevaCitaPage() {
    const router = useRouter();

    
    const [fechaHora, setFechaHora] = useState("");
    const [motivo, setMotivo] = useState("");
    const [notas, setNotas] = useState("");
    const [estado, setEstado] = useState("Programada"); 
    const [idPaciente, setIdPaciente] = useState<number | "">("");
    const [idDoctor, setIdDoctor] = useState<number | "">("");

    const [guardando, setGuardando] = useState(false);

    const handleGuardarCita = async (e: React.FormEvent) => {
        e.preventDefault();

        
        if (!fechaHora || !motivo || !idPaciente || !idDoctor) {
            alert("Por favor llena los campos obligatorios.");
            return;
        }

        setGuardando(true);

        const nuevaCita = {
            fechaHora: new Date(fechaHora).toISOString(), 
            motivo,
            notas,
            estado,
            idPaciente: Number(idPaciente),
            idDoctor: Number(idDoctor)
        };

        try {
            const respuesta = await fetch(`${API_URL}/cita`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(nuevaCita)
            });

            const jsonResultado: RespuestaAPI<any> = await respuesta.json();

            if (respuesta.ok && jsonResultado.exitoso) {
                alert("¡Cita agendada con éxito!");
                router.push("/citas"); 
            } else {
                alert(jsonResultado.mensaje || "Hubo un error al agendar la cita.");
            }
        } catch (error) {
            console.error("Error al guardar:", error);
            alert("Error de red al conectar con el servidor.");
        } finally {
            setGuardando(false);
        }
    };

    return (
        <div className="p-6 max-w-2xl mx-auto">
            <div className="mb-6 flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-800">Agendar Nueva Cita</h1>
                <Link href="/citas" className="text-sm font-semibold text-blue-600 hover:underline">
                    ← Volver a la agenda
                </Link>
            </div>

            <form onSubmit={handleGuardarCita} className="bg-white p-6 rounded-lg border border-gray-200 shadow-md space-y-5">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                        <label htmlFor="idPaciente" className="block text-sm font-medium text-gray-700 mb-1">
                            ID del Paciente *
                        </label>
                        <input 
                            type="number" 
                            id="idPaciente"
                            value={idPaciente}
                            onChange={(e) => setIdPaciente(e.target.value ? Number(e.target.value) : "")}
                            required
                            min="1"
                            placeholder="Ej. 1"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                    </div>

                    <div>
                        <label htmlFor="idDoctor" className="block text-sm font-medium text-gray-700 mb-1">
                            ID del Médico *
                        </label>
                        <input 
                            type="number" 
                            id="idDoctor"
                            value={idDoctor}
                            onChange={(e) => setIdDoctor(e.target.value ? Number(e.target.value) : "")}
                            required
                            min="1"
                            placeholder="Ej. 3"
                            className="w-full px-3 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                        <label htmlFor="fechaHora" className="block text-sm font-medium text-gray-700 mb-1">
                            Fecha y Hora *
                        </label>
                        <input 
                            type="datetime-local" 
                            id="fechaHora"
                            value={fechaHora}
                            onChange={(e) => setFechaHora(e.target.value)}
                            required
                            className="w-full px-3 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-700"
                        />
                    </div>

                    <div>
                        <label htmlFor="estado" className="block text-sm font-medium text-gray-700 mb-1">
                            Estado de la Cita
                        </label>
                        <select
                            id="estado"
                            value={estado}
                            onChange={(e) => setEstado(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-700"
                        >
                            <option value="Programada">Programada</option>
                            <option value="Confirmada">Confirmada</option>
                            <option value="Pendiente">Pendiente</option>
                            <option value="Completada">Completada</option>
                            <option value="Cancelada">Cancelada</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label htmlFor="motivo" className="block text-sm font-medium text-gray-700 mb-1">
                        Motivo de la Cita *
                    </label>
                    <input 
                        type="text" 
                        id="motivo"
                        value={motivo}
                        onChange={(e) => setMotivo(e.target.value)}
                        required
                        placeholder="Ej. Consulta general, Chequeo de rutina, etc."
                        className="w-full px-3 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    />
                </div>

                <div>
                    <label htmlFor="notas" className="block text-sm font-medium text-gray-700 mb-1">
                        Notas Adicionales (Opcional)
                    </label>
                    <textarea 
                        id="notas"
                        value={notas}
                        onChange={(e) => setNotas(e.target.value)}
                        rows={3}
                        placeholder="Instrucciones previas, comentarios para recepción..."
                        className="w-full px-3 py-2 border border-gray-300 rounded-md outline-none focus:ring-2 focus:ring-blue-500 text-sm resize-none"
                    />
                </div>

                <div className="pt-4 flex items-center justify-end gap-4 border-t border-gray-100">
                    <Link href="/citas" className="text-sm font-medium text-gray-500 hover:text-gray-800 transition-colors">
                        Cancelar
                    </Link>
                    <button 
                        type="submit"
                        disabled={guardando}
                        className="bg-blue-600 text-white font-semibold py-2 px-6 rounded-md shadow hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed text-sm"
                    >
                        {guardando ? "Guardando..." : "Agendar Cita"}
                    </button>
                </div>
            </form>
        </div>
    )
}