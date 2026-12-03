import {
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonMenu,
  IonMenuToggle,
  IonPage,
  IonRouterOutlet,
  IonSplitPane,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { barChartOutline, cardOutline, homeOutline } from 'ionicons/icons';
import React from 'react';
import { Navigate, Route } from 'react-router';
import Inicio from '../pages/Inicio';
import Movimientos from '../pages/Movimientos';
import Presupuesto from '../pages/Presupuesto';
import DetalleTransaccion from '../pages/DetalleTransaccion';

const Menu: React.FC = () => {
  const paths = [
    { name: 'Inicio', url: '/inicio', icon: homeOutline },
    { name: 'Movimientos', url: '/movimientos', icon: cardOutline },
    { name: 'Presupuesto', url: '/presupuesto', icon: barChartOutline },
  ];

  return (
    <IonMenu contentId="main" side="end">
      <IonHeader>
        <IonToolbar>
          <IonTitle>Menu</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent>
        <IonList>
          {paths.map((item, index) => (
            <IonMenuToggle autoHide={false} key={index}>
              <IonItem button routerLink={item.url} routerDirection="none">
                <IonLabel>{item.name}</IonLabel>
              </IonItem>
            </IonMenuToggle>
          ))}
        </IonList>
      </IonContent>
    </IonMenu>
  );
};

export default Menu;
