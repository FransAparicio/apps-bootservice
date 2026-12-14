import axios from 'axios';

export function getApiErrorMessage(exception: unknown): string {
    if (axios.isAxiosError(exception)) {
        if (!exception.response) {
            return 'No se pudo conectar con la API. Verifica que el servidor esté en ejecución.';
        }

        const message = exception.response.data?.message;

        if (Array.isArray(message)) {
            return message.join(', ');
        }

        return message || exception.message;
    }

    return 'Ocurrió un error inesperado.';
}
