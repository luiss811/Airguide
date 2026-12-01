import type { ReactNode } from 'react';
import { useJsApiLoader, type Libraries } from '@react-google-maps/api';

// Keep the same array across renders so the API is only loaded once.
const libraries: Libraries = ['maps', 'routes'];

function MapsApiReady({ apiKey, children }: { apiKey: string; children: ReactNode }) {
    const { isLoaded, loadError } = useJsApiLoader({
        id: 'google-map-script',
        googleMapsApiKey: apiKey,
        version: 'quarterly',
        language: 'es',
        region: 'MX',
        libraries,
    });

    if (loadError) {
        return <MapsError message="No pudimos cargar Google Maps. Revisa tu conexión y vuelve a intentarlo." />;
    }

    if (!isLoaded) {
        return <div role="status" className="h-screen flex items-center justify-center">Cargando mapas...</div>;
    }

    return <>{children}</>;
}

function MapsError({ message }: { message: string }) {
    return (
        <div role="alert" className="h-screen flex flex-col gap-4 items-center justify-center p-6 text-center">
            <p>{message}</p>
            <button type="button" onClick={() => window.location.reload()} className="bg-app-blue text-white px-4 py-2 rounded-lg">
                Volver a intentar
            </button>
        </div>
    );
}

export function MapsApiLoader({ children }: { children: ReactNode }) {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();

    if (!apiKey) {
        return <MapsError message="El mapa no está configurado. Contacta al administrador para habilitar Google Maps." />;
    }

    if (apiKey.startsWith('ABQIAA')) {
        return <MapsError message="La clave de Google Maps es de una versión anterior. Contacta al administrador para actualizarla." />;
    }

    return <MapsApiReady apiKey={apiKey}>{children}</MapsApiReady>;
}
