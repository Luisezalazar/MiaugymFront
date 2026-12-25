import React from 'react'
import { Navigate } from 'react-router-dom'

// Direccion vieja: el plan ahora vive dentro de Comidas.
export const CaloricSurplus = () => <Navigate to='/food?plan=surplus' replace />
