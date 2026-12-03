import {
  createGesture,
  Gesture,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonImg,
  IonItem,
  IonMenuButton,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import './Presupuesto.css';
import { useEffect, useRef, useState } from 'react';
import ZoomableImage from '../components/ZoomableImage';

const Presupuesto: React.FC = () => {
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
        <ZoomableImage src="/assets/imagen-prueba.jpg" alt="Prueba foto" />
      </IonContent>
    </IonPage>
  );
};

export default Presupuesto;
