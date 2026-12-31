# El asistente para WhatsApp, Instagram y Messenger, listo para Cloud Run. Las variables están al inicio de servidor/servidor.js
FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY motor/ motor/
COPY servidor/ servidor/
COPY warren/ warren/
USER node
# Cloud Run indica el puerto en la variable PORT (8080 si no hay otra)
CMD ["node", "servidor/servidor.js"]
