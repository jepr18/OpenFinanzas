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
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import './DetalleTransaccion.css';
import { cartOutline, cartSharp, createOutline, trashOutline } from 'ionicons/icons';

const DetalleTransaccion: React.FC = () => {
  return (
    <IonPage>
      <IonHeader>
        <IonToolbar className="header-toolbar">
          <section className="header-section">
            <div className="logo-mark-outline">
              <IonButtons>
                <IonBackButton></IonBackButton>
              </IonButtons>
            </div>
            <div className="header-title-outline">
              <IonTitle className="header-title">Detalle de la transacción</IonTitle>
            </div>
          </section>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <IonIcon className="icono-transaccion" icon={cartOutline}></IonIcon>
        <IonText className="precio-transaccion">-RD$48.20</IonText>
        <IonText className="estado-transaccion">Completado</IonText>

        <IonList>
          <IonItem>
            <IonLabel>Concepto</IonLabel>
            <IonText>Supermercado</IonText>
          </IonItem>
          <IonItem>
            <IonLabel>Categoría</IonLabel>
            <IonText>Alimentación</IonText>
          </IonItem>
          <IonItem>
            <IonLabel>Fecha y hora</IonLabel>
            <IonText>Hoy, 10:45AM</IonText>
          </IonItem>
          <IonItem>
            <IonLabel>Cuenta</IonLabel>
            <IonText>Cuenta principal</IonText>
          </IonItem>
          <IonItem>
            <IonLabel>Referencia</IonLabel>
            <IonText>#OF-250610-0842</IonText>
          </IonItem>
          <IonItem>
            <IonLabel>Nota</IonLabel>
            <IonText>Compra habitual</IonText>
          </IonItem>
        </IonList>

        <IonButtons>
          <IonButton className="boton-editar">
            <IonIcon icon={createOutline}></IonIcon>
            <IonLabel>Editar movimiento</IonLabel>
          </IonButton>
          <IonButton className="boton-eliminar">
            <IonIcon icon={trashOutline}></IonIcon>
            <IonLabel>Eliminar movimiento</IonLabel>
          </IonButton>
        </IonButtons>
      </IonContent>
    </IonPage>
  );
};

export default DetalleTransaccion;
