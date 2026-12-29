FROM node:20-alpine

RUN apk add --no-cache python3 py3-pip ffmpeg ttf-freefont \
 && pip3 install --no-cache-dir --break-system-packages yt-dlp

WORKDIR /app
COPY package*.json ./
RUN npm install --omit=dev
COPY src ./src

ENV NODE_ENV=production DATA_DIR=/app/data
VOLUME ["/app/data"]

CMD ["node", "src/index.js"]
