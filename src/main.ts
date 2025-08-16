// server/src/main.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // --- HABILITAR CORS AQUÍ ---
  app.enableCors({
    origin: 'http://localhost:3000', // La dirección de tu frontend
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE', // Métodos permitidos
    credentials: true,
  });
  // --- FIN DE LA CONFIGURACIÓN DE CORS ---

  app.setGlobalPrefix('api');
  await app.listen(3001);
  console.log(`Application is running on: ${await app.getUrl()}`);
}
bootstrap();