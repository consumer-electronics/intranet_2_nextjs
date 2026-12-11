import { NextResponse } from 'next/server';

const LEGACY_BASE_URL = process.env.URL_DYNAMICS;
const LEGACY_ENDPOINT = `${(LEGACY_BASE_URL || '').replace(/\/+$/, '')}/pantallas/intranet/paginas/gestion_humana/solicitud_permisos_vacas.php`;

/**
 * Crea una solicitud de vacaciones.
 *
 * Equivale a la acción legacy `crearPermiso` del archivo
 * `solicitud_permisos_vacas.php`. El formulario original se envía como
 * multipart/form-data con los campos:
 *   - idUsu
 *   - formInicioPermiso (YYYY-MM-DD)
 *   - formInicioDias (1-30)
 *   - observaciones
 *   - rol (cargo del usuario, desde dataUser.car_nombre)
 *
 * El backend responde con el JSON del nuevo registro (contiene sp_id) o con
 * un mensaje de error en texto plano.
 */
export async function POST(request) {
    try {
        const incoming = await request.formData().catch(() => null);
        if (!incoming) {
            return NextResponse.json(
                { message: 'No se recibieron los datos del formulario.' },
                { status: 400 }
            );
        }

        // Reconstruye el FormData para reenviarlo al backend legacy.
        const formData = new FormData();
        formData.set('accion', 'crearPermiso');

        const fields = [
            'idUsu',
            'formInicioPermiso',
            'formInicioDias',
            'observaciones',
            'rol',
        ];

        fields.forEach((key) => {
            const value = incoming.get(key);
            if (value != null) formData.set(key, String(value));
        });

        const legacyResponse = await fetch(LEGACY_ENDPOINT, {
            method: 'POST',
            headers: {
                Accept: 'application/json',
            },
            body: formData,
            cache: 'no-store',
        });

        const text = (await legacyResponse.text()).trim();
        const errorStatus = legacyResponse.ok ? 400 : legacyResponse.status;

        if (!text) {
            return NextResponse.json(
                { ok: false, message: 'No se ha podido enviar el formulario.' },
                { status: errorStatus }
            );
        }

        // Intenta parsear la respuesta JSON del backend legacy:
        // - Éxito: ID numérico (ej. "123" / 123) u objeto con sp_id.
        // - Error con json_encode: string JSON (ej. "\"No se encontró un jefe...\"").
        // - Error en texto plano: entra al catch y se devuelve el mensaje tal cual.
        try {
            const parsed = JSON.parse(text);

            if (typeof parsed === 'string') {
                const trimmedParsed = parsed.trim();
                if (/^\d+$/.test(trimmedParsed) && Number(trimmedParsed) > 0) {
                    return NextResponse.json({ ok: true, data: trimmedParsed });
                }
                return NextResponse.json(
                    { ok: false, message: trimmedParsed || 'No se ha podido enviar el formulario.' },
                    { status: errorStatus }
                );
            }

            if (typeof parsed === 'number') {
                if (parsed > 0) {
                    return NextResponse.json({ ok: true, data: parsed });
                }
                return NextResponse.json(
                    { ok: false, message: 'No se ha podido enviar el formulario.' },
                    { status: errorStatus }
                );
            }

            if (parsed && typeof parsed === 'object') {
                if (parsed.ok === false || parsed.error || parsed.Error) {
                    return NextResponse.json(
                        {
                            ok: false,
                            message:
                                parsed.message ||
                                parsed.error ||
                                parsed.Error ||
                                'No se ha podido enviar el formulario.',
                        },
                        { status: errorStatus }
                    );
                }
                return NextResponse.json({ ok: true, data: parsed });
            }

            return NextResponse.json(
                { ok: false, message: 'No se ha podido enviar el formulario.' },
                { status: errorStatus }
            );
        } catch (_) {
            return NextResponse.json(
                { ok: false, message: text || 'No se ha podido enviar el formulario.' },
                { status: errorStatus }
            );
        }
    } catch (error) {
        return NextResponse.json(
            { message: 'No se ha podido enviar el formulario.' },
            { status: 500 }
        );
    }
}
