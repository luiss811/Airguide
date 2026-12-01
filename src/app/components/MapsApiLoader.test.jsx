import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useJsApiLoader } from '@react-google-maps/api';
import { MapsApiLoader } from './MapsApiLoader';

vi.mock('@react-google-maps/api', () => ({ useJsApiLoader: vi.fn() }));

describe('Google Maps API loading', () => {
    let container;
    let root;
    const childMounted = vi.fn();

    function MapContent() {
        childMounted();
        return <div>Mapa listo</div>;
    }

    function renderMap() {
        act(() => root.render(<MapsApiLoader><MapContent /></MapsApiLoader>));
    }

    beforeEach(() => {
        Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
        vi.clearAllMocks();
        vi.stubEnv('VITE_GOOGLE_MAPS_API_KEY', 'test-browser-key');
        vi.mocked(useJsApiLoader).mockReturnValue({ isLoaded: false, loadError: undefined });
        container = document.createElement('div');
        document.body.appendChild(container);
        root = createRoot(container);
    });

    afterEach(() => {
        act(() => root.unmount());
        container.remove();
        vi.unstubAllEnvs();
    });

    it.each(['', '   ', 'YOUR_API_KEY', 'ABQIAA-old-v2-key'])(
        'does not request Google Maps or mount map content with invalid key %j',
        (key) => {
            vi.stubEnv('VITE_GOOGLE_MAPS_API_KEY', key);
            renderMap();
            expect(container.querySelector('[role="alert"]')).not.toBeNull();
            expect(useJsApiLoader).not.toHaveBeenCalled();
            expect(childMounted).not.toHaveBeenCalled();
        },
    );

    it('waits for the API before mounting code that accesses google.maps', () => {
        renderMap();
        expect(container.querySelector('[role="status"]')?.textContent).toContain('Cargando mapas');
        expect(childMounted).not.toHaveBeenCalled();

        vi.mocked(useJsApiLoader).mockReturnValue({ isLoaded: true, loadError: undefined });
        renderMap();
        expect(container.textContent).toBe('Mapa listo');
        expect(childMounted).toHaveBeenCalledOnce();
        expect(useJsApiLoader).toHaveBeenCalledWith(expect.objectContaining({
            googleMapsApiKey: 'test-browser-key',
            version: 'quarterly',
            libraries: ['maps', 'routes'],
        }));
    });

    it('shows an API loading error without mounting map content', () => {
        vi.mocked(useJsApiLoader).mockReturnValue({ isLoaded: false, loadError: new Error('Network error') });
        renderMap();
        expect(container.querySelector('[role="alert"]')?.textContent).toContain('No pudimos cargar Google Maps');
        expect(container.querySelector('button')?.textContent).toContain('Volver a intentar');
        expect(childMounted).not.toHaveBeenCalled();
    });
});
