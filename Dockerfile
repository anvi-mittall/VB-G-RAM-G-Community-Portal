FROM node:22-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --omit=dev
COPY . .
RUN mkdir -p private_uploads && chown node:node private_uploads
USER node
EXPOSE 3000
CMD ["sh", "-c", "npm run db:setup && npm start"]
