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
  IonSpinner,
} from '@ionic/react';
import { barChartOutline, add } from 'ionicons/icons';
import { useRef, useState } from 'react';
import './Movimientos.css';
import { useConsultaLocal, useDatabase } from '../context/DatabaseContext';
import {
  eliminarTransaccion,
  obtenerResumen,
  obtenerTransacciones,
  TipoTransaccion,
  Transaccion,
} from '../services/servicioTransacciones';
import { usarFormularioTransaccion } from '../hooks/usarFormularioTransaccion';
import {
  esHoy,
  formatearBalance,
  formatearMonto,
  formatearMontoConSigno,
  iconoTransaccion,
  nombreMes,
  rangoMesActual,
} from '../utils/formato';

type Pestana = 'todos' | 'ingresos' | 'gastos';

const TIPO_POR_PESTANA: Record<Pestana, TipoTransaccion | undefined> = {
  todos: undefined,
  ingresos: 'ingreso',
  gastos: 'gasto',
};

const Movimientos: React.FC = () => {
  const [tabBarMovimientos, setTabBarMovimientos] = useState<Pestana>('todos');
  const router = useIonRouter();
  const { db, notificarCambio } = useDatabase();
  const { abrir: abrirFormulario } = usarFormularioTransaccion();

  const [menuAccion] = useIonActionSheet();
  const timerLongPress = useRef<ReturnType<typeof setTimeout> | null>(null);

  const tipo = TIPO_POR_PESTANA[tabBarMovimientos];

  const { datos: transacciones, cargando } = useConsultaLocal(
    (conexion) => obtenerTransacciones(conexion, { tipo }),
    [] as Transaccion[],
    [tipo]
  );
  const { datos: resumenMes } = useConsultaLocal(
    (conexion) => obtenerResumen(conexion, rangoMesActual()),
    { ingresos: 0, gastos: 0, balance: 0 }
  );

  const deHoy = transacciones.filter((t) => esHoy(t.fecha));
  const anteriores = transacciones.filter((t) => !esHoy(t.fecha));

  const mes = nombreMes();
  const tarjeta = {
    todos: { titulo: `Balance de ${mes}`, valor: formatearBalance(resumenMes.balance) },
    ingresos: { titulo: `Ingresos de ${mes}`, valor: `+${formatearMonto(resumenMes.ingresos)}` },
    gastos: { titulo: `Gastos de ${mes}`, valor: `-${formatearMonto(resumenMes.gastos)}` },
  }[tabBarMovimientos];

  const eliminar = async (id: string) => {
    await eliminarTransaccion(db, id);
    notificarCambio();
  };

  const empezarLongPress = (t: Transaccion) => {
    timerLongPress.current = setTimeout(() => {
      menuAccion({
        header: '¿Qué desea realizar con esta entrada?',
        buttons: [
          {
            text: 'Ver detalles',
            handler: () => router.push(`/detalle-transaccion/${t.id}`),
          },
          {
            text: 'Editar',
            handler: () => abrirFormulario(t.tipo, t),
          },
          {
            text: 'Eliminar',
            role: 'destructive',
            handler: () => {
              void eliminar(t.id);
            },
          },
          {
            text: 'Cancelar',
            role: 'cancel',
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

  const renderItem = (t: Transaccion) => (
    <IonItemSliding key={t.id}>
      <IonItem
        className="item-long-press"
        onPointerDown={() => empezarLongPress(t)}
        onPointerUp={cancelarLongPress}
        onPointerLeave={cancelarLongPress}
        onPointerCancel={cancelarLongPress}
        onContextMenu={(e) => e.preventDefault()}
      >
        <IonIcon icon={iconoTransaccion(t)}></IonIcon>
        <IonLabel>{t.concepto}</IonLabel>
        <IonText>{formatearMontoConSigno(t)}</IonText>
      </IonItem>
      <IonItemOptions side="end" onIonSwipe={() => eliminar(t.id)}>
        <IonItemOption color="danger" expandable onClick={() => eliminar(t.id)}>
          Eliminar
        </IonItemOption>
      </IonItemOptions>
    </IonItemSliding>
  );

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

        {/* One layout for all three tabs; only the filter and card change */}
        <div className={`tab-${tabBarMovimientos}`}>
          <IonCard className="tab-card">
            <IonCardHeader className="tab-card-header">
              <IonText>{tarjeta.titulo}</IonText>
            </IonCardHeader>
            <IonCardContent className="tab-card-content">
              <IonText>{tarjeta.valor}</IonText>
              <IonIcon icon={barChartOutline} size="large" color="light"></IonIcon>
            </IonCardContent>
          </IonCard>

          {cargando ? (
            <div className="ion-text-center ion-padding">
              <IonSpinner />
            </div>
          ) : transacciones.length === 0 ? (
            <p className="ion-padding ion-text-center">No hay movimientos.</p>
          ) : (
            <IonList>
              {deHoy.length > 0 && (
                <IonItemGroup>
                  <IonItemDivider>
                    <IonLabel>Hoy</IonLabel>
                  </IonItemDivider>
                  {deHoy.map(renderItem)}
                </IonItemGroup>
              )}

              {anteriores.length > 0 && (
                <IonItemGroup>
                  <IonItemDivider>
                    <IonLabel>Anteriores</IonLabel>
                  </IonItemDivider>
                  {anteriores.map(renderItem)}
                </IonItemGroup>
              )}
            </IonList>
          )}
        </div>

        <IonFab slot="fixed" horizontal="end" vertical="bottom">
          <IonFabButton
            onClick={() =>
              menuAccion({
                header: 'Nuevo movimiento',
                buttons: [
                  { text: 'Ingreso', handler: () => abrirFormulario('ingreso') },
                  { text: 'Gasto', handler: () => abrirFormulario('gasto') },
                  { text: 'Cancelar', role: 'cancel' },
                ],
              })
            }
          >
            <IonIcon icon={add}></IonIcon>
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default Movimientos;