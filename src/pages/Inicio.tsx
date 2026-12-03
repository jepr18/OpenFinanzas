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
  IonMenu,
  IonMenuButton,
  IonButtons,
} from '@ionic/react';
import ExploreContainer from '../components/ExploreContainer';
import './Inicio.css';
import {
  eyeOutline,
  arrowUp,
  arrowDown,
  addOutline,
  removeOutline,
  statsChartOutline,
  walletOutline,
  cartOutline,
  cashOutline,
  homeOutline,
} from 'ionicons/icons';
import Menu from '../components/Menu';

const Inicio: React.FC = () => {
  function actualizarPagina(event: RefresherCustomEvent) {
    setTimeout(() => {
      // Any calls to load data go here
      event.detail.complete();
    }, 2000);
  }

  return (
      <IonPage>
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
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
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
              <IonText className="balance-principal">RD$2,485.60</IonText>
              <IonGrid>
                <IonRow className="row-ingresos-gastos">
                  <IonCol className="columna-ingresos-gastos">
                    <div className="columna">
                      <div className="columna-icono">
                        <IonIcon icon={arrowUp} size="large"></IonIcon>
                      </div>
                      <div className="columna-detalle">
                        <div>Ingresos</div>
                        <div>RD$2,120.00</div>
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
                        <div>RD$634.00</div>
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
                    <IonButton>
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
                    <IonButton>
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
                    <IonButton>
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
                    <IonButton>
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
                  <p>Junio 2026</p>
                </div>
              </IonCol>
              <IonCol className="actividad-reciente-boton">
                <IonButton>Ver todo</IonButton>
              </IonCol>
            </IonRow>
            <IonRow>
              <IonList>
                <IonItem>
                  <IonIcon icon={cartOutline}></IonIcon>
                  <IonLabel>Supermercado</IonLabel>
                  <IonText>-RD$48.20</IonText>
                </IonItem>
                <IonItem>
                  <IonIcon icon={cashOutline}></IonIcon>
                  <IonLabel>Salario</IonLabel>
                  <IonText>+RD$1,850.00</IonText>
                </IonItem>
                <IonItem>
                  <IonIcon icon={homeOutline}></IonIcon>
                  <IonLabel>Alquiler</IonLabel>
                  <IonText>+RD$420.00</IonText>
                </IonItem>
              </IonList>
            </IonRow>
          </IonGrid>
        </IonContent>
      </IonPage>
  );
};

export default Inicio;
