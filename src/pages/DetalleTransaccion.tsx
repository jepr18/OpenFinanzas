import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonPage,
  IonSpinner,
  IonText,
  IonTitle,
  IonToolbar,
  useIonAlert,
  useIonRouter,
} from '@ionic/react';
import { useParams } from 'react-router-dom';
import './DetalleTransaccion.css';
import { createOutline, trashOutline } from 'ionicons/icons';
import { useConsultaLocal, useDatabase } from '../context/DatabaseContext';
import { eliminarTransaccion, obtenerTransaccion } from '../services/servicioTransacciones';
import { usarFormularioTransaccion } from '../hooks/usarFormularioTransaccion';
import { formatearFechaHora, formatearMontoConSigno, iconoTransaccion } from '../utils/formato';

const DetalleTransaccion: React.FC = () => {
  const { id = '' } = useParams<{ id: string }>();
  const router = useIonRouter();
  const { db, notificarCambio } = useDatabase();
  const { abrir: abrirFormulario } = usarFormularioTransaccion();
  const [presentarAlerta] = useIonAlert();

  const { datos: transaccion, cargando } = useConsultaLocal(
    (conexion) => obtenerTransaccion(conexion, id),
    null,
    [id]
  );

  const confirmarEliminar = () => {
    if (!transaccion) return;
    presentarAlerta({
      header: 'Eliminar movimiento',
      message: `¿Eliminar "${transaccion.concepto}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            await eliminarTransaccion(db, transaccion.id);
            notificarCambio();
            router.canGoBack() ? router.goBack() : router.push('/movimientos', 'root');
          },
        },
      ],
    });
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="header-toolbar">
          <section className="header-section">
            <div className="logo-mark-outline">
              <IonButtons>
                <IonBackButton defaultHref="/movimientos"></IonBackButton>
              </IonButtons>
            </div>
            <div className="header-title-outline">
              <IonTitle className="header-title">Detalle de la transacción</IonTitle>
            </div>
          </section>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        {cargando ? (
          <div className="ion-text-center ion-padding">
            <IonSpinner />
          </div>
        ) : !transaccion ? (
          <p className="ion-padding ion-text-center">Este movimiento no existe o fue eliminado.</p>
        ) : (
          <>
            <IonIcon className="icono-transaccion" icon={iconoTransaccion(transaccion)}></IonIcon>
            <IonText className="precio-transaccion">{formatearMontoConSigno(transaccion)}</IonText>
            <IonText className="estado-transaccion">
              {transaccion.estado_sync === 'sincronizado' ? 'Sincronizado' : 'Pendiente de sincronizar'}
            </IonText>

            <IonList>
              <IonItem>
                <IonLabel>Concepto</IonLabel>
                <IonText>{transaccion.concepto}</IonText>
              </IonItem>
              <IonItem>
                <IonLabel>Categoría</IonLabel>
                <IonText>{transaccion.categoria}</IonText>
              </IonItem>
              <IonItem>
                <IonLabel>Fecha y hora</IonLabel>
                <IonText>{formatearFechaHora(transaccion.fecha)}</IonText>
              </IonItem>
              <IonItem>
                <IonLabel>Cuenta</IonLabel>
                <IonText>{transaccion.cuenta}</IonText>
              </IonItem>
              {transaccion.referencia && (
                <IonItem>
                  <IonLabel>Referencia</IonLabel>
                  <IonText>{transaccion.referencia}</IonText>
                </IonItem>
              )}
              {transaccion.notas && (
                <IonItem>
                  <IonLabel>Nota</IonLabel>
                  <IonText>{transaccion.notas}</IonText>
                </IonItem>
              )}
            </IonList>

            <IonButtons>
              <IonButton
                className="boton-editar"
                onClick={() => abrirFormulario(transaccion.tipo, transaccion)}
              >
                <IonIcon icon={createOutline}></IonIcon>
                <IonLabel>Editar movimiento</IonLabel>
              </IonButton>
              <IonButton className="boton-eliminar" onClick={confirmarEliminar}>
                <IonIcon icon={trashOutline}></IonIcon>
                <IonLabel>Eliminar movimiento</IonLabel>
              </IonButton>
            </IonButtons>
          </>
        )}
      </IonContent>
    </IonPage>
  );
};

export default DetalleTransaccion;