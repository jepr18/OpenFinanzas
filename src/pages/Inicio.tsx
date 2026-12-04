import {
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonIcon,
  IonCard,
  IonCardHeader,
  IonCardContent,
  IonText,
  IonRow,
  IonCol,
  IonGrid,
  IonButton,
  IonList,
  IonItem,
  IonLabel,
  IonRefresher,
  IonRefresherContent,
  RefresherCustomEvent,
  IonMenuButton,
  IonToast,
  IonSpinner,
} from '@ionic/react';
import './Inicio.css';
import {
  eyeOutline,
  arrowUp,
  arrowDown,
  addOutline,
  removeOutline,
  statsChartOutline,
  walletOutline,
} from 'ionicons/icons';
import { useConsultaLocal, useDatabase } from '../context/DatabaseContext';
import { obtenerResumen, obtenerTransacciones } from '../services/servicioTransacciones';
import { usarFormularioTransaccion } from '../hooks/usarFormularioTransaccion';
import {
  formatearMonto,
  formatearMontoConSigno,
  iconoTransaccion,
  mesYAnio,
} from '../utils/formato';

const Inicio: React.FC = () => {
  const { sincronizar, enLinea } = useDatabase();
  const { abrir: abrirFormulario } = usarFormularioTransaccion();

  // Ejecutar de nuevo cuando el estado de conexión cambia
  const { datos: resumen } = useConsultaLocal(
    (db) => obtenerResumen(db),
    { ingresos: 0, gastos: 0, balance: 0 }
  );
  const { datos: recientes, cargando } = useConsultaLocal(
    (db) => obtenerTransacciones(db, { limite: 5 }),
    []
  );

  // Pull-to-refresh: aincronizar con el servidor, la aplicación actualiza los componentes.
  async function actualizarPagina(event: RefresherCustomEvent) {
    await sincronizar();
    event.detail.complete();
  }

  return (
    <IonPage>
      <IonToast
        isOpen={!enLinea}
        message="Sin conexión. Tus cambios se guardan y se sincronizarán al reconectar."
        duration={0}
        position="top"
        color="danger"
      />
      <IonToast
        isOpen={enLinea}
        message="Conexión recuperada. Sincronizando cambios..."
        duration={500}
        position="top"
        color="success"
      />
      <IonHeader>
        <IonToolbar className="header-toolbar">
          <section className="header-section">
            <div className="logo-mark-outline">
              <IonIcon className="logo-mark">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="m3 17 6-6 4 4 8-8"></path>
                  <path d="M15 7h6v6"></path>
                </svg>
              </IonIcon>
            </div>
            <div className="header-title-outline">
              <IonTitle className="header-title">OpenFinanzas</IonTitle>
            </div>
            <IonMenuButton></IonMenuButton>
          </section>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <IonRefresher slot="fixed" pullFactor={0.5} pullMin={100} pullMax={200} onIonRefresh={actualizarPagina}>
          <IonRefresherContent></IonRefresherContent>
        </IonRefresher>
        <IonCard className="balance-card">
          <IonCardHeader>
            <div className="balance-header">
              <div>Balance total</div>
              <IonIcon icon={eyeOutline}></IonIcon>
            </div>
          </IonCardHeader>
          <IonCardContent>
            <IonText className="balance-principal">
              {resumen.balance < 0 ? '-' : ''}
              {formatearMonto(Math.abs(resumen.balance))}
            </IonText>
            <IonGrid>
              <IonRow className="row-ingresos-gastos">
                <IonCol className="columna-ingresos-gastos">
                  <div className="columna">
                    <div className="columna-icono">
                      <IonIcon icon={arrowUp} size="large"></IonIcon>
                    </div>
                    <div className="columna-detalle">
                      <div>Ingresos</div>
                      <div>{formatearMonto(resumen.ingresos)}</div>
                    </div>
                  </div>
                </IonCol>
                <IonCol className="columna-ingresos-gastos">
                  <div className="columna">
                    <div className="columna-icono">
                      <IonIcon icon={arrowDown} size="large"></IonIcon>
                    </div>
                    <div className="columna-detalle">
                      <div>Gastos</div>
                      <div>{formatearMonto(resumen.gastos)}</div>
                    </div>
                  </div>
                </IonCol>
              </IonRow>
            </IonGrid>
          </IonCardContent>
        </IonCard>

        <IonGrid>
          <IonRow>
            <IonCol>
              <div className="botones-inicio">
                <div className="boton-inicio">
                  <IonButton onClick={() => abrirFormulario('ingreso')}>
                    <IonIcon icon={addOutline}></IonIcon>
                  </IonButton>
                </div>
                <div className="boton-texto">
                  <IonText>Ingresar</IonText>
                </div>
              </div>
            </IonCol>
            <IonCol>
              <div className="botones-inicio">
                <div className="boton-inicio">
                  <IonButton onClick={() => abrirFormulario('gasto')}>
                    <IonIcon icon={removeOutline}></IonIcon>
                  </IonButton>
                </div>
                <div className="boton-texto">
                  <IonText>Gastar</IonText>
                </div>
              </div>
            </IonCol>
            <IonCol>
              <div className="botones-inicio">
                <div className="boton-inicio">
                  <IonButton routerLink="/movimientos">
                    <IonIcon icon={walletOutline}></IonIcon>
                  </IonButton>
                </div>
                <div className="boton-texto">
                  <IonText>Movimientos</IonText>
                </div>
              </div>
            </IonCol>
            <IonCol>
              <div className="botones-inicio">
                <div className="boton-inicio">
                  <IonButton routerLink="/presupuesto">
                    <IonIcon icon={statsChartOutline}></IonIcon>
                  </IonButton>
                </div>
                <div className="boton-texto">
                  <IonText>Presupuesto</IonText>
                </div>
              </div>
            </IonCol>
          </IonRow>
        </IonGrid>

        <IonGrid>
          <IonRow className="actividad-reciente-header">
            <IonCol>
              <div className="actividad-reciente-titulo">
                <h3>Actividad reciente</h3>
                <p>{mesYAnio()}</p>
              </div>
            </IonCol>
            <IonCol className="actividad-reciente-boton">
              <IonButton routerLink="/movimientos">Ver todo</IonButton>
            </IonCol>
          </IonRow>
          <IonRow>
            {cargando ? (
              <IonSpinner />
            ) : recientes.length === 0 ? (
              <p className="ion-padding">Aún no hay movimientos. Pulsa “Ingresar” o “Gastar”.</p>
            ) : (
              <IonList>
                {recientes.map((t) => (
                  <IonItem key={t.id} button routerLink={`/detalle-transaccion/${t.id}`}>
                    <IonIcon icon={iconoTransaccion(t)}></IonIcon>
                    <IonLabel>{t.concepto}</IonLabel>
                    <IonText>{formatearMontoConSigno(t)}</IonText>
                  </IonItem>
                ))}
              </IonList>
            )}
          </IonRow>
        </IonGrid>
      </IonContent>
    </IonPage>
  );
};

export default Inicio;