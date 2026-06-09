"use client"

import { useEffect, useState } from "react"
import { API_URL } from "@/app/api" 
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"

// 1. Modelos de datos limpios basados en tu backend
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

type Paciente = {
    id: number;
    nombre: string;
    apellido: string;
}

type Doctor = {
    id: number;
    nombre: string;
    apellido: string;
}

// Wrapper de ASP.NET
type RespuestaAPI<T> = {
    exitoso: boolean;
    mensaje: string;
    datos: T;
    errores: string[];
}

export default function EditarCitaPage() {
    const params = useParams();
    const router = useRouter();
    const id = params?.id;

    // Estados de control de la pantalla
    const [loading, setLoading] = useState<boolean>(true);
    const [errorMensaje, setErrorMensaje] = useState<string>("");

    // Estados para los campos del formulario
    const [fechaHora, setFechaHora] = useState<string>("");
    const [motivo, setMotivo] = useState<string>("");
    const [notas, setNotas] = useState<string>("");
    const [estado, setEstado] = useState<string>("Programada");
    const [idPaciente, setIdPaciente] = useState<number>(0);
    const [idDoctor, setIdDoctor] = useState<number>(0);

    // Estados para los selectores (catálogos de la API)
    const [listaPacientes, setListaPacientes] = useState<Paciente[]>([]);
    const [listaDoctores, setListaDoctores] = useState<Doctor[]>([]);

    useEffect(() => {
        async function CargarDatosIniciales() {
            if (!id) return;
            try {
                setLoading(true);

                // 1. Cargar catálogo de Pacientes
                const resPacientes = await fetch(`${API_URL}/paciente`);
                const jsonPacientes: RespuestaAPI<Paciente[]> = await resPacientes.json();
                if (jsonPacientes.exitoso && jsonPacientes.datos) {
                    setListaPacientes(jsonPacientes.datos);
                }

                // 2. Cargar catálogo de Doctores
                const resDoctores = await fetch(`${API_URL}/doctores`);
                const jsonDoctores: RespuestaAPI<Doctor[]> = await resDoctores.json();
                if (jsonDoctores.exitoso && jsonDoctores.datos) {
                    setListaDoctores(jsonDoctores.datos);
                }

                // 3. Cargar la Cita actual a editar
                const resCita = await fetch(`${API_URL}/cita/${id}`);
                const jsonCita: RespuestaAPI<Cita> = await resCita.json();

                if (jsonCita.exitoso && jsonCita.datos) {
                    const cita = jsonCita.datos;
                    
                    // Formatear la fecha 'YYYY-MM-DDTHH:MM:SS' a 'YYYY-MM-DDTHH:MM' para el input datetime-local
                    if (cita.fechaHora) {
                        setFechaHora(cita.fechaHora.substring(0, 16));
                    }
                    setMotivo(cita.motivo);
                    setNotas(cita.notas || "");
                    setEstado(cita.estado);
                    setIdPaciente(cita.idPaciente);
                    setIdDoctor(cita.idDoctor);
                } else {
                    setErrorMensaje(jsonCita.mensaje || "No se encontró la cita.");
                }

            } catch (error) {
                console.error("Error al cargar datos iniciales:", error);
                setErrorMensaje("Error al conectar con el servidor.");
            } finally {
                setLoading(false);
            }
        }
        CargarDatosIniciales();
    }, [id]);

    const handleGuardarCambios = async (e: React.FormEvent) => {
        e.preventDefault();

        // Estructura exacta que espera recibir tu [HttpPut] en C#
        const citaActualizada = {
            id: Number(id),
            fechaHora,
            motivo,
            notas,
            estado,
            idPaciente: Number(idPaciente),
            idDoctor: Number(idDoctor)
        };

        try {
            const respuesta = await fetch(`${API_URL}/cita`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(citaActualizada)
            });

            const jsonResultado: RespuestaAPI<any> = await respuesta.json();

            if (respuesta.ok && jsonResultado.exitoso) {
                alert("Cita actualizada con éxito");
                router.push("/citas");
            } else {
                alert(jsonResultado.mensaje || "Hubo un problema al guardar los cambios.");
            }
        } catch (error) {
            console.error("Error al actualizar cita:", error);
            alert("Error de red al intentar actualizar la cita");
        }
    };

    return (
        <div className="p-6 max-w-xl mx-auto">
            {loading ? (
                <div className="flex items-center justify-center h-32">
                    <h1 className="text-xl font-semibold text-gray-600 animate-pulse">
                        Cargando datos de la cita...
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
                    <div className="mb-6 flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-gray-800">Editar Cita</h1>
                        <Link href="/citas" className="text-sm text-gray-500 hover:text-gray-800 transition-colors">
                            ← Cancelar
                        </Link>
                    </div>

                    <form onSubmit={handleGuardarCambios} className="space-y-5 bg-white p-6 rounded-lg border border-gray-200 shadow-md">
                        
                        {/* Fecha y Hora */}
                        <div>
                            <label htmlFor="fechaHora" className="block text-sm font-medium text-gray-700 mb-1">Fecha y Hora</label>
                            <input 
                                type="datetime-local" 
                                id="fechaHora"
                                value={fechaHora}
                                onChange={(e) => setFechaHora(e.target.value)}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 text-gray-900 outline-none font-mono"
                            />
                        </div>

                        {/* Selección de Paciente */}
                        <div>
                            <label htmlFor="paciente" className="block text-sm font-medium text-gray-700 mb-1">Paciente</label>
                            <select
                                id="paciente"
                                value={idPaciente}
                                onChange={(e) => setIdPaciente(Number(e.target.value))}
                                required
                                className="w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 text-gray-900 outline-none"
                            >
                                <option value="" disabled>Seleccione un paciente</option>
                                {listaPacientes.map((pac) => (
                                    <option key={pac.id} value={pac.id}>
                                        {pac.nombre} {pac.apellido} (ID: #{pac.id})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Selección de Médico */}
                        <div>
                            <label htmlFor="doctor" className="block text-sm font-medium text-gray-700 mb-1">Médico Asignado</label>
                            <select
                                id="doctor"
                                value={idDoctor}
                                onChange={(e) => setIdDoctor(Number(e.target.value))}
                                required
                                className="w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 text-gray-900 outline-none"
                            >
                                <option value="" disabled>Seleccione un médico</option>
                                {listaDoctores.map((doc) => (
                                    <option key={doc.id} value={doc.id}>
                                        Dr. {doc.nombre} {doc.apellido} (ID: #{doc.id})
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Estado de la Cita */}
                        <div>
                            <label htmlFor="estado" className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
                            <select
                                id="estado"
                                value={estado}
                                onChange={(e) => setEstado(e.target.value)}
                                required
                                className="w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 text-gray-900 outline-none font-semibold text-blue-700"
                            >
                                <option value="Programada">Programada</option>
                                <option value="Pendiente">Pendiente</option>
                                <option value="Confirmada">Confirmada</option>
                                <option value="Completada">Completada</option>
                                <option value="Cancelada">Cancelada</option>
                            </select>
                        </div>

                        {/* Motivo */}
                        <div>
                            <label htmlFor="motivo" className="block text-sm font-medium text-gray-700 mb-1">Motivo de la Consulta</label>
                            <input 
                                type="text" 
                                id="motivo"
                                value={motivo}
                                onChange={(e) => setMotivo(e.target.value)}
                                required
                                placeholder="Ej. Control general, dolor de cabeza, etc."
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 text-gray-900 outline-none"
                            />
                        </div>

                        {/* Notas */}
                        <div>
                            <label htmlFor="notas" className="block text-sm font-medium text-gray-700 mb-1">Notas / Observaciones</label>
                            <textarea 
                                id="notas"
                                value={notas}
                                onChange={(e) => setNotas(e.target.value)}
                                rows={3}
                                placeholder="Observaciones clínicas o recordatorios adicionales..."
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 text-gray-900 outline-none resize-none"
                            />
                        </div>

                        {/* Botón de Enviar */}
                        <div className="pt-2">
                            <button 
                                type="submit"
                                className="w-full bg-blue-600 text-white font-semibold py-2.5 px-4 rounded-md shadow-md hover:bg-blue-700 active:bg-blue-800 transition-colors cursor-pointer"
                            >
                                Actualizar Agenda de Cita
                            </button>
                        </div>
                    </form>
                </>
            )}
        </div>
    );
}