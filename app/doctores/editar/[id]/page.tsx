"use client"

import { useEffect, useState } from "react"
import { API_URL } from "@/app/api" // Ajusta la ruta si es necesario
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"

// 1. Tipos de datos limpios
type Doctor = {
    id: number;
    nombre: string;
    apellido: string;
    cedulaProfesional: string;
    especialidadId: number;
    nombreEspecialidad: string;
    activo: boolean;
}

type Especialidad = {
    id: number;
    nombre: string;
}


type RespuestaAPI<T> = {
    exitoso: boolean;
    mensaje: string;
    datos: T;
    errores: string[];
}

export default function EditarDoctorPage() {
    const params = useParams();
    const router = useRouter();
    const id = params?.id;

  
    const [loading, setLoading] = useState<boolean>(true);
    const [errorMensaje, setErrorMensaje] = useState<string>("");

  
    const [nombre, setNombre] = useState<string>("");
    const [apellido, setApellido] = useState<string>("");
    const [cedulaProfesional, setCedulaProfesional] = useState<string>("");
    const [especialidadId, setEspecialidadId] = useState<number>(1);
    const [activo, setActivo] = useState<boolean>(true);

  
    const [listaEspecialidades, setListaEspecialidades] = useState<Especialidad[]>([]);

    useEffect(() => {
        async function CargarDatosIniciales() {
            if (!id) return;
            try {
                setLoading(true);

            
                const resEspecialidades = await fetch(`${API_URL}/especialidades`);
                const jsonEspecialidades: RespuestaAPI<Especialidad[]> = await resEspecialidades.json();
                
                if (jsonEspecialidades.exitoso && jsonEspecialidades.datos) {
                    setListaEspecialidades(jsonEspecialidades.datos);
                }

           
                const resDoctor = await fetch(`${API_URL}/doctores/${id}`);
                const jsonDoctor: RespuestaAPI<Doctor> = await resDoctor.json();

                if (jsonDoctor.exitoso && jsonDoctor.datos) {
           
                    setNombre(jsonDoctor.datos.nombre);
                    setApellido(jsonDoctor.datos.apellido);
                    setCedulaProfesional(jsonDoctor.datos.cedulaProfesional);
                    setEspecialidadId(jsonDoctor.datos.especialidadId);
                    setActivo(jsonDoctor.datos.activo);
                } else {
                    setErrorMensaje(jsonDoctor.mensaje || "No se encontró el doctor.");
                }

            } catch (error) {
                console.error("Error al conectar con el servidor:", error);
                setErrorMensaje("Error al conectar con el servidor.");
            } finally {
                setLoading(false);
            }
        }
        CargarDatosIniciales();
    }, [id]);

    const handleGuardarCambios = async (e: React.FormEvent) => {
        e.preventDefault();

  
        const datosActualizados = {
            id: Number(id),
            nombre,
            apellido,
            cedulaProfesional,
            especialidadId: Number(especialidadId),
            activo
        };

        try {
            const respuesta = await fetch(`${API_URL}/doctores`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(datosActualizados)
            });

     
            const jsonResultado: RespuestaAPI<any> = await respuesta.json();

            if (respuesta.ok && jsonResultado.exitoso) {
                alert("Doctor actualizado con éxito");
                router.push("/doctores");
            } else {
                alert(jsonResultado.mensaje || "Hubo un problema al guardar los cambios en el servidor");
            }
        } catch (error) {
            console.error("Error al actualizar doctor:", error);
            alert("Error de red al intentar actualizar");
        }
    };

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
                        <h1 className="text-2xl font-bold text-gray-800">Editar Médico</h1>
                        <Link href="/doctores" className="text-sm text-gray-500 hover:text-gray-800 transition-colors">
                            ← Cancelar
                        </Link>
                    </div>

                    <form onSubmit={handleGuardarCambios} className="space-y-5 bg-white p-6 rounded-lg border border-gray-200 shadow-md">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">ID Doctor</label>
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
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 text-gray-900 outline-none"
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
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 text-gray-900 outline-none"
                            />
                        </div>

                 
                        <div>
                            <label htmlFor="cedula" className="block text-sm font-medium text-gray-700 mb-1">Cédula Profesional</label>
                            <input 
                                type="text" 
                                id="cedula"
                                value={cedulaProfesional}
                                onChange={(e) => setCedulaProfesional(e.target.value)}
                                required
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 font-mono text-gray-900 outline-none"
                            />
                        </div>

                  
                        <div>
                            <label htmlFor="especialidad" className="block text-sm font-medium text-gray-700 mb-1">Especialidad</label>
                            <select
                                id="especialidad"
                                value={especialidadId}
                                onChange={(e) => setEspecialidadId(Number(e.target.value))}
                                className="w-full px-3 py-2 border border-gray-300 bg-white rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 text-gray-900 outline-none transition-all"
                            >
                                {listaEspecialidades.map((esp) => (
                                    <option key={esp.id} value={esp.id}>
                                        {esp.nombre}
                                    </option>
                                ))}
                            </select>
                        </div>

            
                        <div className="flex items-center gap-2 pt-2">
                            <input
                                type="checkbox"
                                id="activo"
                                checked={activo}
                                onChange={(e) => setActivo(e.target.checked)}
                                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
                            />
                            <label htmlFor="activo" className="text-sm font-medium text-gray-700 select-none cursor-pointer">
                                El médico se encuentra activo
                            </label>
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