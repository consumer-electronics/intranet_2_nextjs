'use client';

import { useCallback, useState } from 'react';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';

import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import PersonOffIcon from '@mui/icons-material/PersonOff';
import RefreshIcon from '@mui/icons-material/Refresh';

/**
 * Accesos al portal financiero.
 */
export default function IncapacidadesTab() {
    const [loadingDestination, setLoadingDestination] = useState(null);
    const [errorDestination, setErrorDestination] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');

    const openPortal = useCallback(async (destination) => {
        setLoadingDestination(destination);
        setErrorDestination(null);
        setErrorMsg('');

        const portalWindow = window.open('about:blank', '_blank');
        if (!portalWindow) {
            setLoadingDestination(null);
            setErrorDestination(destination);
            setErrorMsg('El navegador bloqueó la ventana emergente. Permite las ventanas emergentes para este sitio.');
            return;
        }

        try {
            const response = await fetch('/api/rrhh/incapacidades/sso-token', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ destination }),
                cache: 'no-store',
            });

            const data = await response.json();

            if (!response.ok || !data?.redirectUrl) {
                throw new Error(data?.message || 'No se pudo generar el acceso');
            }

            portalWindow.location.replace(data.redirectUrl);
        } catch (error) {
            portalWindow.close();
            setErrorDestination(destination);
            setErrorMsg(error.message || 'Error inesperado al generar el acceso');
        } finally {
            setLoadingDestination(null);
        }
    }, []);

    const buttons = [
        {
            destination: 'incapacidades',
            label: 'Incapacidades',
            icon: <LocalHospitalIcon />,
            variant: 'contained',
        },
        {
            destination: 'retiros',
            label: 'Retiros',
            icon: <PersonOffIcon />,
            variant: 'contained',
        },
    ];

    return (
        <Box sx={{ px: { xs: 2, sm: 3 }, py: 3 }}>
            <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                sx={{ alignItems: { xs: 'stretch', sm: 'center' } }}
            >
                {buttons.map((button) => {
                    const isLoading = loadingDestination === button.destination;
                    const hasError = errorDestination === button.destination;

                    return (
                        <Button
                            key={button.destination}
                            id={`btn-${button.destination}-portal`}
                            variant={button.variant}
                            size="large"
                            disabled={Boolean(isLoading)}
                            startIcon={
                                isLoading
                                    ? <CircularProgress size={18} color="inherit" />
                                    : hasError
                                      ? <RefreshIcon />
                                      : button.icon
                            }
                            endIcon={!isLoading && !hasError ? <OpenInNewIcon /> : null}
                            onClick={() => openPortal(button.destination)}
                            sx={{
                                minWidth: { xs: '100%', sm: 180 },
                                minHeight: 48,
                                borderRadius: 2,
                                textTransform: 'none',
                                fontWeight: 700,
                                boxShadow: button.variant === 'contained'
                                    ? '0 4px 12px rgba(25, 118, 210, 0.18)'
                                    : 'none',
                            }}
                        >
                            {isLoading
                                ? 'Iniciando sesión…'
                                : hasError
                                  ? 'Reintentar'
                                  : button.label}
                        </Button>
                    );
                })}
            </Stack>

            {errorMsg && (
                <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>
                    {errorMsg}
                </Alert>
            )}
        </Box>
    );
}
