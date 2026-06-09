"use client"

import Link from "next/link"

export default function Navbar() {
    return (
        <nav className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-50">
            <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                
                <div className="flex items-center gap-2">    
                    <span className="text-lg font-bold tracking-tight text-gray-900">
                        Hospital <span className="text-blue-600">Guerrero Negro</span>
                    </span>
                </div>

                <div className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
                    <Link href="/" className="hover:text-blue-600 transition-colors">
                        Inicio
                    </Link>
                    <Link href="/pacientes" className="hover:text-blue-600 transition-colors">
                        Pacientes
                    </Link>
                    <Link href="/citas" className="hover:text-blue-600 transition-colors">
                        Citas
                    </Link>
                    <Link href="/doctores" className="hover:text-blue-600 transition-colors">
                        Doctores
                    </Link>
                    <Link href="/especialidades" className="hover:text-blue-600 transition-colors">
                        Especialidades
                    </Link>
                    <Link href="/medicos" className="hover:text-blue-600 transition-colors">
                        Historias Clínicas
                    </Link>
                    <Link href="/medicos" className="hover:text-blue-600 transition-colors">
                        Evoluciones
                    </Link>
                </div>
            </div>
        </nav>
    )
}