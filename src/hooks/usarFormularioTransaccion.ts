import { useIonAlert, useIonToast } from '@ionic/react';
import { useDatabase } from '../context/DatabaseContext';
import {
  actualizarTransaccion,
  crearTransaccion,
  TipoTransaccion,
  Transaccion,
} from '../services/servicioTransacciones';
import { aCentavos } from '../utils/formato';

const CUENTA_POR_DEFECTO = 'Cuenta principal';

/**
 * Quick create/edit form using an Ionic alert, so you can test the whole flow
 * (save locally -> sync -> screens update) before building a full form page.
 */
export const usarFormularioTransaccion = () => {
  const { db, notificarCambio } = useDatabase();
  const [presentarAlerta] = useIonAlert();
  const [presentarToast] = useIonToast();

  const abrir = (tipo: TipoTransaccion, existente?: Transaccion) => {
    const editando = Boolean(existente);

    presentarAlerta({
      header: editando
        ? 'Editar movimiento'
        : tipo === 'ingreso'
          ? 'Nuevo ingreso'
          : 'Nuevo gasto',
      inputs: [
        {
          name: 'concepto',
          placeholder: 'Concepto (ej. Supermercado)',
          value: existente?.concepto ?? '',
        },
        {
          name: 'monto',
          type: 'number',
          placeholder: 'Monto (ej. 48.20)',
          value: existente ? (existente.monto_centavos / 100).toFixed(2) : '',
          attributes: { min: 0, step: '0.01', inputmode: 'decimal' },
        },
        {
          name: 'categoria',
          placeholder: 'Categoría (ej. Alimentación)',
          value: existente?.categoria ?? '',
        },
        {
          name: 'notas',
          placeholder: 'Nota (opcional)',
          value: existente?.notas ?? '',
        },
      ],
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Guardar',
          handler: (valores: Record<string, string>) => {
            const concepto = valores.concepto?.trim();
            const categoria = valores.categoria?.trim();
            const monto = aCentavos(valores.monto);

            if (!concepto || !categoria || monto === null || monto === 0) {
              presentarToast({
                message: 'Completa concepto, monto y categoría',
                duration: 2000,
                color: 'warning',
                position: 'top',
              });
              return false; // keep the alert open
            }

            const datos = {
              tipo: existente?.tipo ?? tipo,
              monto_centavos: monto,
              concepto,
              categoria,
              cuenta: existente?.cuenta ?? CUENTA_POR_DEFECTO,
              notas: valores.notas?.trim() || null,
            };

            const guardar = existente
              ? actualizarTransaccion(db, existente.id, datos)
              : crearTransaccion(db, datos);

            guardar
              .then(() => notificarCambio())
              .catch((error) => {
                console.error(error);
                presentarToast({
                  message: 'No se pudo guardar el movimiento',
                  duration: 2500,
                  color: 'danger',
                  position: 'top',
                });
              });
          },
        },
      ],
    });
  };

  return { abrir };
};