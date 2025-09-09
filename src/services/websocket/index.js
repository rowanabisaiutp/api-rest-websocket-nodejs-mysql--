/**
 * Módulo WebSocket para el sistema de notificaciones
 * Exporta todas las clases necesarias para el manejo de WebSocket
 */

const WebSocketClient = require('./websocketClient');
const NotificationUI = require('./notificationUI');
const NotificationApp = require('./notificationApp');

module.exports = {
    WebSocketClient,
    NotificationUI,
    NotificationApp
};
