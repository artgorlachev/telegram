FROM node:20-alpine
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY prisma ./prisma
COPY src ./src
COPY tsconfig.json ./
EXPOSE 3001
CMD ["npm", "run", "dev"]
