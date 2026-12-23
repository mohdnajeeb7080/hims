# Builds the website and runs the server inside Docker (port 5002)
FROM node:20
WORKDIR /app
COPY . .
RUN npm run setup
EXPOSE 5002
CMD ["npm", "start"]
