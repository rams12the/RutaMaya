#!/bin/bash

(
    set -e

    for archivo in /rutamaya-triggers/*.sql; do
        if [ -f "$archivo" ]; then
            echo "Ejecutando $archivo"

            psql -v ON_ERROR_STOP=1 \
                --username "$POSTGRES_USER" \
                --dbname "$POSTGRES_DB" \
                -f "$archivo"
        fi
    done
)