import {
  IonApp,
  IonContent,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonSpinner,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { homeOutline, cardOutline, barChartOutline } from 'ionicons/icons';
import { Navigate, Route } from 'react-router-dom';
import { usarSqlDatabase } from './hooks/usarSqlDatabase';
import { DatabaseProvider } from './context/DatabaseContext';

import Inicio from './pages/Inicio';
import Movimientos from './pages/Movimientos';
import Presupuesto from './pages/Presupuesto';
import DetalleTransaccion from './pages/DetalleTransaccion';
import Menu from './components/Menu';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * For more info, please see:
 * https://ionicframework.com/docs/theming/dark-mode
 */

/* import '@ionic/react/css/palettes/dark.always.css'; */
/* import '@ionic/react/css/palettes/dark.class.css'; */
// import '@ionic/react/css/palettes/dark.system.css';

/* Theme variables */
import './theme/variables.css';

setupIonicReact();

const App: React.FC = () => {
  const { db, isLoading, error } = usarSqlDatabase();

  if (isLoading) {
    return (
      <IonApp>
        <IonContent className="ion-padding">
          <IonSpinner />
          <p>Initializing database...</p>
        </IonContent>
      </IonApp>
    );
  }

  if (error || !db) {
    return (
      <IonApp>
        <IonContent className="ion-padding">
          <p>Database error: {error}</p>
        </IonContent>
      </IonApp>
    );
  }

  return (
    <IonApp>
      {/* Makes the database, sync and change notifications available to every page */}
      <DatabaseProvider db={db}>
        <IonReactRouter>
          <Menu />
          <IonTabs>
            <IonRouterOutlet id="main">
              <Route path="/inicio" element={<Inicio />} />
              <Route path="/movimientos" element={<Movimientos />} />
              <Route path="/presupuesto" element={<Presupuesto />} />
              <Route path="/detalle-transaccion/:id" element={<DetalleTransaccion />} />
              <Route path="/" element={<Navigate to="/inicio" replace />} />
            </IonRouterOutlet>
            <IonTabBar slot="bottom">
              <IonTabButton tab="inicio" href="/inicio">
                <IonIcon aria-hidden="true" icon={homeOutline} />
                <IonLabel>Inicio</IonLabel>
              </IonTabButton>
              <IonTabButton tab="movimientos" href="/movimientos">
                <IonIcon aria-hidden="true" icon={cardOutline} />
                <IonLabel>Movimientos</IonLabel>
              </IonTabButton>
              <IonTabButton tab="presupuesto" href="/presupuesto">
                <IonIcon aria-hidden="true" icon={barChartOutline} />
                <IonLabel>Presupuesto</IonLabel>
              </IonTabButton>
            </IonTabBar>
          </IonTabs>
        </IonReactRouter>
      </DatabaseProvider>
    </IonApp>
  );
};

export default App;