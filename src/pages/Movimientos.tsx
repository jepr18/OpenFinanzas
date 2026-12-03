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
  IonTabBar,
  IonTabButton,
  IonItemGroup,
  IonItemDivider,
  IonFab,
  IonFabButton,
  useIonActionSheet,
  useIonRouter,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonMenuButton,
} from '@ionic/react';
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
  barChartOutline,
  globeOutline,
  add,
} from 'ionicons/icons';
import { useRef, useState } from 'react';
import ExploreContainer from '../components/ExploreContainer';
import './Movimientos.css';

const Movimientos: React.FC = () => {
  const [tabBarMovimientos, setTabBarMovimientos] = useState('todos');
  const router = useIonRouter();

  const [menuAccion] = useIonActionSheet();
  const timerLongPress = useRef<ReturnType<typeof setTimeout> | null>(null);
  

  const empezarLongPress = () => {
    timerLongPress.current = setTimeout(() => {
      menuAccion({
        header: '¿Qué desea realizar con esta entrada?',
        buttons: [
          {
            text: 'Ver detalles',
            handler: () => router.push('/detalle-transaccion'),
          },
          {
            text: 'Editar',
            handler: () => console.log('Editar ha sido presionado.'),
          },
          {
            text: 'Eliminar',
            role: 'destructive',
            handler: () => console.log('Eliminar ha sido presionado.'),
          },
          {
            text: 'Cancelar',
            role: 'cancel',
            handler: () => console.log('Cancelar ha sido presionado.'),
          },
        ],
      });
    }, 600);
  };

  const cancelarLongPress = () => {
    if (timerLongPress.current) {
      clearTimeout(timerLongPress.current);
      timerLongPress.current = null;
    }
  };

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
        <IonTabBar className="movimientos-tab-bar">
          <IonTabButton
            tab="todos"
            selected={tabBarMovimientos === 'todos'}
            onClick={() => setTabBarMovimientos('todos')}
          >
            <IonLabel>Todos</IonLabel>
          </IonTabButton>

          <IonTabButton
            tab="ingresos"
            selected={tabBarMovimientos === 'ingresos'}
            onClick={() => setTabBarMovimientos('ingresos')}
          >
            <IonLabel>Ingresos</IonLabel>
          </IonTabButton>

          <IonTabButton
            tab="gastos"
            selected={tabBarMovimientos === 'gastos'}
            onClick={() => setTabBarMovimientos('gastos')}
          >
            <IonLabel>Gastos</IonLabel>
          </IonTabButton>
        </IonTabBar>

        {tabBarMovimientos === 'todos' && (
          <div className="tab-todos">
            <IonCard className="tab-card">
              <IonCardHeader className="tab-card-header">
                <IonText>Balance de Noviembre</IonText>
              </IonCardHeader>
              <IonCardContent className="tab-card-content">
                <IonText>+RD$1,485.60</IonText>
                <IonIcon icon={barChartOutline} size="large" color="light"></IonIcon>
              </IonCardContent>
            </IonCard>

            <IonList>
              <IonItemGroup>
                <IonItemDivider>
                  <IonLabel>Hoy</IonLabel>
                </IonItemDivider>
                <div
                  className="item-long-press"
                  onPointerDown={empezarLongPress}
                  onPointerUp={cancelarLongPress}
                  onPointerLeave={cancelarLongPress}
                  onPointerCancel={cancelarLongPress}
                  onContextMenu={(e) => e.preventDefault()}
                >
                  <IonItem>
                    <IonIcon icon={cartOutline}></IonIcon>
                    <IonLabel>Supermercado</IonLabel>
                    <IonText>-RD$48.20</IonText>
                  </IonItem>
                </div>
              </IonItemGroup>

              <IonItemGroup>
                <IonItemDivider>
                  <IonLabel>Anteriores</IonLabel>
                </IonItemDivider>
                <IonItemSliding>
                  <IonItem>
                    <IonIcon icon={walletOutline}></IonIcon>
                    <IonLabel>Salario</IonLabel>
                    <IonText>+RD$1,850.00</IonText>
                  </IonItem>
                  <IonItemOptions side="end">
                    <IonItemOption color="danger" expandable>
                      Eliminar
                    </IonItemOption>
                  </IonItemOptions>
                </IonItemSliding>
                <IonItemSliding>
                  <IonItem>
                    <IonIcon icon={homeOutline}></IonIcon>
                    <IonLabel>Alquiler</IonLabel>
                    <IonText>-RD$420.00</IonText>
                  </IonItem>
                  <IonItemOptions side="end">
                    <IonItemOption color="danger" expandable>
                      Eliminar
                    </IonItemOption>
                  </IonItemOptions>
                </IonItemSliding>
                <IonItemSliding>
                  <IonItem>
                    <IonIcon icon={globeOutline}></IonIcon>
                    <IonLabel>Internet</IonLabel>
                    <IonText>-RD$32.50</IonText>
                  </IonItem>
                  <IonItemOptions side="end">
                    <IonItemOption color="danger" expandable>
                      Eliminar
                    </IonItemOption>
                  </IonItemOptions>
                </IonItemSliding>
              </IonItemGroup>
            </IonList>
          </div>
        )}

        {tabBarMovimientos === 'ingresos' && (
          <div className="tab-ingresos">
            <IonCard className="tab-card">
              <IonCardHeader className="tab-card-header">
                <IonText>Ingresos de Noviembre</IonText>
              </IonCardHeader>
              <IonCardContent className="tab-card-content">
                <IonText>+RD$1,850.00</IonText>
                <IonIcon icon={barChartOutline} size="large" color="light"></IonIcon>
              </IonCardContent>
            </IonCard>

            <IonList>
              <IonItemGroup>
                <IonItemDivider>
                  <IonLabel>Anteriores</IonLabel>
                </IonItemDivider>
                <IonItem>
                  <IonIcon icon={walletOutline}></IonIcon>
                  <IonLabel>Salario</IonLabel>
                  <IonText>+RD$1,850.00</IonText>
                </IonItem>
              </IonItemGroup>
            </IonList>
          </div>
        )}

        {tabBarMovimientos === 'gastos' && (
          <div className="tab-gastos">
            <IonCard className="tab-card">
              <IonCardHeader className="tab-card-header">
                <IonText>Gastos de Noviembre</IonText>
              </IonCardHeader>
              <IonCardContent className="tab-card-content">
                <IonText>+RD$500.70</IonText>
                <IonIcon icon={barChartOutline} size="large" color="light"></IonIcon>
              </IonCardContent>
            </IonCard>

            <IonList>
              <IonItemGroup>
                <IonItemDivider>
                  <IonLabel>Hoy</IonLabel>
                </IonItemDivider>
                <IonItem>
                  <IonIcon icon={cartOutline}></IonIcon>
                  <IonLabel>Supermercado</IonLabel>
                  <IonText>-RD$48.20</IonText>
                </IonItem>
              </IonItemGroup>

              <IonItemGroup>
                <IonItemDivider>
                  <IonLabel>Anteriores</IonLabel>
                </IonItemDivider>
                <IonItem>
                  <IonIcon icon={homeOutline}></IonIcon>
                  <IonLabel>Alquiler</IonLabel>
                  <IonText>-RD$420.00</IonText>
                </IonItem>
                <IonItem>
                  <IonIcon icon={globeOutline}></IonIcon>
                  <IonLabel>Internet</IonLabel>
                  <IonText>-RD$32.50</IonText>
                </IonItem>
              </IonItemGroup>
            </IonList>
          </div>
        )}

        <IonFab slot="fixed" horizontal="end" vertical="bottom">
          <IonFabButton>
            <IonIcon icon={add}></IonIcon>
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default Movimientos;
